// Sổ dự báo: ghi lúc đưa ra, không sửa về sau, tự chấm khi đến hạn.
// Mỗi nguồn, mã, kỳ hạn chỉ ghi dự báo ĐẦU TIÊN của mỗi phiên: ghi cả 480 lần một ngày sẽ chỉ nhân bản cùng một dự báo.
const S = require('./store'), X = require('./stats');
const DAYS = { '1 tuần': 7, '1 tháng': 30, '3 tháng': 91 }, HS = Object.keys(DAYS), MIN_WINDOWS = 12;
const ok = (lo, hi) => Number.isFinite(lo) && Number.isFinite(hi) && lo > 0 && hi > lo;
const TARGET = .6827, TOL = .05; // khoảng ±1 độ lệch chuẩn; lệch dưới 5 điểm % coi là đạt

// fs: state.forecasts của Agent; bars: { mã: [[ngày, giá đóng cửa], ...] } từ chính lần tải giá đó
function record(src, fs, bars, now = Date.now()) {
  let n = 0;
  for (const f of fs) { const b = bars[f.id], base = b && b.length && b.at(-1)[0]; if (!base || !(f.last > 0)) continue;
    for (const r of f.rows) if (DAYS[r.h] && ok(r.lo, r.hi)) n += S.addForecast({ src, id: f.id, name: f.n, h: r.h, base_date: base, due: X.addDays(base, DAYS[r.h]), at: now, base: f.last, lo: r.lo, hi: r.hi }) }
  return n;
}
// Chấm khi đã có phiên SAU ngày hạn: lúc đó giá của ngày hạn chắc chắn đã chốt. Nghỉ lễ thì dùng phiên gần nhất trước hạn.
function resolve(bars) {
  let n = 0;
  for (const o of S.openForecasts()) { const b = bars[o.id]; if (!b || !b.length || b.at(-1)[0] <= o.due) continue;
    const e = b.findLast(r => r[0] <= o.due); // không có phiên nào trong kỳ, hoặc app tắt quá lâu: bỏ, không đoán
    if ((!e || e[0] < o.due) && b.at(-1)[0] < X.addDays(o.due, 4)) continue; // thiếu giá đúng ngày hạn: nguồn có thể bù sau, chờ thêm rồi mới coi là nghỉ lễ
    if (e && e[0] > o.base_date) S.closeForecast(o, 'done', e[0], e[1]); else S.closeForecast(o, 'void', null, null); n++ }
  return n;
}
const inside = r => r.out >= r.lo && r.out <= r.hi;
// Dự báo gối nhau và các mã đi cùng nhau, nên độ chắc chắn tính theo đợt không chồng lấn, không theo số dự báo.
function windows(rows, days) {
  const W = []; let end = '';
  for (const r of [...rows].sort((a, b) => a.base_date < b.base_date ? -1 : 1)) { if (r.base_date >= end) { W.push([]); end = X.addDays(r.base_date, days) } W.at(-1).push(inside(r) ? 1 : 0) }
  return W.map(X.mean);
}
// ok: sát mục tiêu. narrow: khoảng quá hẹp (tự tin quá mức). wide: quá rộng. unsure: lệch nhưng có thể do may rủi.
function summary(rows, h) {
  const n = rows.length; if (!n) return { n: 0, windows: 0, verdict: 'wait' };
  const w = windows(rows, DAYS[h]), m = X.mean(w), e = 2.2 * X.sd(w) / Math.sqrt(w.length), part = f => rows.filter(f).length / n, cover = part(inside);
  return { n, cover, below: part(r => r.out < r.lo), above: part(r => r.out > r.hi), width: X.median(rows.map(r => (r.hi - r.lo) / r.base)), windows: w.length,
    verdict: w.length < MIN_WINDOWS ? 'wait' : Math.abs(cover - TARGET) <= TOL ? 'ok' : m + e < TARGET ? 'narrow' : m - e > TARGET ? 'wide' : 'unsure' };
}
function score() {
  const all = S.listForecasts(), done = all.filter(r => r.status === 'done'), open = all.filter(r => r.status === 'open'), table = [];
  for (const src of ['rule', 'claude']) for (const h of HS) { const pick = r => r.src === src && r.h === h, wait = open.filter(pick);
    if (all.some(pick)) table.push({ src, h, ...summary(done.filter(pick), h), open: wait.length, next: wait.map(r => r.due).sort()[0] || null }) }
  return { table, need: MIN_WINDOWS, void: all.filter(r => r.status === 'void').length, since: all.map(r => r.base_date).sort()[0] || null,
    recent: done.sort((a, b) => a.out_date < b.out_date ? 1 : -1).slice(0, 30).map(r => ({ src: r.src, n: r.name, h: r.h, from: r.base_date, to: r.out_date, base: r.base, lo: r.lo, hi: r.hi, out: r.out, pos: r.out < r.lo ? -1 : r.out > r.hi ? 1 : 0 })) };
}
// Claude trả văn xuôi kèm một dòng máy đọc: DUBAO=[{"id":"VNI","r":[[1500,1600],[1450,1650],[1350,1750]]}]. Tách dòng đó ra; hỏng thì bỏ, không đoán số.
function parseClaude(text, base) {
  const m = text.match(/^[ \t`*]*DUBAO\s*=\s*(\[.*\])[ \t`*]*$/m); if (!m) return { text, fs: [] };
  let L = []; try { L = JSON.parse(m[1]) } catch {}
  const fs = (Array.isArray(L) ? L : []).map(x => { const b = x && base.find(f => f.id === x.id); return b && Array.isArray(x.r) && x.r.length === 3 && x.r.every(q => Array.isArray(q) && ok(q[0], q[1]) && q[0] < b.last && q[1] > b.last) ? { id: b.id, n: b.n, last: b.last, rows: HS.map((h, i) => ({ h, lo: x.r[i][0], hi: x.r[i][1] })) } : null }).filter(Boolean);
  return { text: text.replace(m[0], '').trim(), fs };
}
module.exports = { record, resolve, score, summary, parseClaude, DAYS };
