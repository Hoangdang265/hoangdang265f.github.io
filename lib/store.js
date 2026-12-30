// Cơ sở dữ liệu cục bộ (SQLite có sẵn trong Node, không cần cài gói). Lưu ở ~/.finance-skill/finance.db
// Mỗi số liệu giữ cả ngày quan sát (date) lẫn lúc app nhìn thấy (seen_at): số bị sửa về sau được ghi thành bản mới, không đè bản cũ.
const fs = require('fs'), os = require('os'), path = require('path');
const { DatabaseSync } = require('node:sqlite');
const DIR = process.env.FS_HOME || path.join(os.homedir(), '.finance-skill');
fs.mkdirSync(DIR, { recursive: true });
const db = new DatabaseSync(path.join(DIR, 'finance.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;
CREATE TABLE IF NOT EXISTS obs(id TEXT, date TEXT, seen_at INTEGER, value REAL NOT NULL, src TEXT, PRIMARY KEY(id,date,seen_at)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS fetchlog(id TEXT PRIMARY KEY, ok_at INTEGER, err TEXT, err_at INTEGER);
CREATE TABLE IF NOT EXISTS alerts(key TEXT PRIMARY KEY, at INTEGER, kind TEXT, sev INTEGER, title TEXT, detail TEXT, src TEXT, url TEXT, sent INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS commitments(id INTEGER PRIMARY KEY AUTOINCREMENT, symbol TEXT, year INTEGER, said TEXT, plan REAL, actual REAL, unit TEXT, src TEXT, at INTEGER);
CREATE TABLE IF NOT EXISTS reports(symbol TEXT, day TEXT, at INTEGER, json TEXT, PRIMARY KEY(symbol,day));
CREATE TABLE IF NOT EXISTS forecasts(src TEXT, id TEXT, name TEXT, h TEXT, base_date TEXT, due TEXT, at INTEGER, base REAL, lo REAL, hi REAL, status TEXT DEFAULT 'open', out_date TEXT, out REAL, PRIMARY KEY(src,id,h,base_date));
CREATE TABLE IF NOT EXISTS notices(key TEXT PRIMARY KEY, topic TEXT, at INTEGER, last_at INTEGER, level INTEGER, facts TEXT, src TEXT, status TEXT, read INTEGER, sent INTEGER, done TEXT);
CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);`);
const q = {};
const st = sql => q[sql] || (q[sql] = db.prepare(sql));
const LATEST = `SELECT o.date date,o.value value,o.src src,o.seen_at seen FROM obs o WHERE o.id=? AND o.seen_at=(SELECT MAX(seen_at) FROM obs p WHERE p.id=o.id AND p.date=o.date)`;

// rows: [[ngày 'YYYY-MM-DD', giá trị], ...]. Chỉ ghi khi mới hoặc khi giá trị thay đổi đáng kể.
function putSeries(id, rows, src = '', now = Date.now()) {
  const old = new Map(st(LATEST).all(id).map(r => [r.date, r.value])); let n = 0;
  db.exec('BEGIN');
  try {
    for (const [d, v] of rows) { if (!d || !Number.isFinite(v)) continue; const p = old.get(d);
      if (p != null && Math.abs(p - v) <= 1e-9 * Math.max(1, Math.abs(p))) continue;
      st('INSERT OR REPLACE INTO obs(id,date,seen_at,value,src) VALUES(?,?,?,?,?)').run(id, d, now, v, src); n++ }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e }
  return n;
}
const series = (id, from = '0000') => st(LATEST + ' AND o.date>=? ORDER BY o.date').all(id, from).map(r => [r.date, r.value]);
const lastRow = id => st(LATEST + ' ORDER BY o.date DESC LIMIT 1').get(id) || null;
const dropObs = (id, date) => st('DELETE FROM obs WHERE id=? AND date=?').run(id, date).changes;
const logOk = id => st('INSERT INTO fetchlog(id,ok_at,err) VALUES(?,?,NULL) ON CONFLICT(id) DO UPDATE SET ok_at=excluded.ok_at,err=NULL').run(id, Date.now());
const logErr = (id, e) => st('INSERT INTO fetchlog(id,err,err_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET err=excluded.err,err_at=excluded.err_at').run(id, String(e).slice(0, 200), Date.now());
const getLog = id => st('SELECT * FROM fetchlog WHERE id=?').get(id) || {};
// Trả về true nếu là cảnh báo mới (cùng key chỉ ghi một lần).
const addAlert = a => st('INSERT OR IGNORE INTO alerts(key,at,kind,sev,title,detail,src,url) VALUES(?,?,?,?,?,?,?,?)').run(a.key, a.at || Date.now(), a.kind, a.sev, a.title, a.detail || '', a.src || '', a.url || '').changes > 0;
const listAlerts = (days = 30) => st('SELECT * FROM alerts WHERE at>=? ORDER BY at DESC LIMIT 200').all(Date.now() - days * 864e5);
const unsent = (minSev, hours) => st('SELECT * FROM alerts WHERE sent=0 AND sev>=? AND at>=? ORDER BY sev DESC, at DESC LIMIT 5').all(minSev, Date.now() - hours * 36e5);
const markSent = key => st('UPDATE alerts SET sent=1 WHERE key=?').run(key);
const kvGet = (k, d = null) => { const r = st('SELECT v FROM kv WHERE k=?').get(k); return r ? JSON.parse(r.v) : d };
const kvSet = (k, v) => st('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k, JSON.stringify(v));
const listCommit = s => st('SELECT * FROM commitments WHERE symbol=? ORDER BY year DESC,id DESC').all(s);
const addCommit = c => st('INSERT INTO commitments(symbol,year,said,plan,actual,unit,src,at) VALUES(?,?,?,?,?,?,?,?)').run(c.symbol, c.year, c.said, c.plan, c.actual, c.unit, c.src, Date.now());
const delCommit = (id, s) => st('DELETE FROM commitments WHERE id=? AND symbol=?').run(id, s).changes;
const getReport = (s, day) => { const r = st('SELECT json,at FROM reports WHERE symbol=? AND day=?').get(s, day); return r ? { ...JSON.parse(r.json), at: r.at } : null };
const putReport = (s, day, j) => st('INSERT OR REPLACE INTO reports(symbol,day,at,json) VALUES(?,?,?,?)').run(s, day, Date.now(), JSON.stringify(j));
// Dự báo đã ghi thì không ghi đè; chỉ dự báo đang mở mới được chấm, và chỉ một lần.
const addForecast = f => st('INSERT OR IGNORE INTO forecasts(src,id,name,h,base_date,due,at,base,lo,hi) VALUES(?,?,?,?,?,?,?,?,?,?)').run(f.src, f.id, f.name, f.h, f.base_date, f.due, f.at, f.base, f.lo, f.hi).changes;
const openForecasts = () => st("SELECT * FROM forecasts WHERE status='open'").all();
const closeForecast = (f, status, d, v) => st("UPDATE forecasts SET status=?,out_date=?,out=? WHERE src=? AND id=? AND h=? AND base_date=? AND status='open'").run(status, d, v, f.src, f.id, f.h, f.base_date).changes;
const listForecasts = () => st('SELECT * FROM forecasts').all();
const listNotices = () => st('SELECT * FROM notices ORDER BY at DESC LIMIT 60').all().map(n => ({ ...n, facts: JSON.parse(n.facts), src: JSON.parse(n.src), done: JSON.parse(n.done) }));
const saveNotice = n => st('INSERT OR REPLACE INTO notices(key,topic,at,last_at,level,facts,src,status,read,sent,done) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(n.key, n.topic, n.at, n.last_at, n.level, JSON.stringify(n.facts), JSON.stringify(n.src), n.status, n.read, n.sent, JSON.stringify(n.done));
const close = () => db.close();
module.exports = { DIR, putSeries, series, lastRow, dropObs, logOk, logErr, getLog, addAlert, listAlerts, unsent, markSent, kvGet, kvSet, listCommit, addCommit, delCommit, getReport, putReport, addForecast, openForecasts, closeForecast, listForecasts, listNotices, saveNotice, close };
