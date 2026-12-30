/* Chạy một lượt rồi thoát: lấy số liệu, nhờ Claude viết (nếu có), khóa bằng mật khẩu, ghi trang tĩnh ra _site.
   Biến: FS_USER, FS_PASS (bắt buộc), FS_WATCH (tùy chọn, JSON {"wl":[...],"custom":[...]}), CLAUDE_CODE_OAUTH_TOKEN (tùy chọn).
   Nhật ký chạy trên GitHub là công khai: chỉ in con số, không in mã theo dõi hay nội dung. */
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), K = require('./seal');
const ROOT = path.join(__dirname, '..'), PUB = path.join(ROOT, 'public'), OUT = path.resolve(process.env.FS_OUT || path.join(ROOT, '_site')), STATE = path.resolve(process.env.FS_STATE || path.join(ROOT, '_state', 'state.enc'));
const { FS_USER: USER, FS_PASS: PASS } = process.env, bad = K.weak(USER, PASS); if (bad) { console.error('Dừng: ' + bad); process.exit(1) }
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-cloud-')); process.env.FS_HOME = HOME; process.env.AGENT_LLM_MINUTES ||= '360'; process.env.PLAN_MINUTES ||= '180';
if (!process.env.CLAUDE_CODE_OAUTH_TOKEN && !process.env.FS_LOCAL_CLAUDE) process.env.AGENT_NO_LLM = '1';
const T0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a), sleep = ms => new Promise(r => setTimeout(r, ms));
const limit = (p, ms) => Promise.race([p, sleep(ms)]);
const slim = r => JSON.parse(JSON.stringify(r, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? +v.toPrecision(8) : v));

// Danh sách mã mặc định và bảng ngành lấy thẳng từ app để không bao giờ lệch nhau
function appLists() { const s = fs.readFileSync(path.join(PUB, 'app.js'), 'utf8'), cut = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Không đọc được danh sách mã trong app.js'); return s.slice(i, j + b.length) };
  const x = vm.runInNewContext(`${cut('const A = [', '\n];')}${cut('const SECTORS=', '};')};({A,SECTORS})`), l = (s.match(/^let WL=(\[[^\]]*\])/m) || [])[1]; return { A: x.A, vn: Object.values(x.SECTORS).join(' ').split(/\s+/).filter(c => /^[A-Z0-9]{3}$/.test(c) && c !== 'VNI'), wl: JSON.parse(l.replace(/'/g, '"')) } }
function watchList(raw, base) { let j = {}; if (raw) try { j = JSON.parse(raw) } catch { throw new Error('FS_WATCH không phải JSON hợp lệ') }
  const custom = (Array.isArray(j.custom) ? j.custom : []).filter(a => a && /^[\w.^=-]{1,15}$/.test(a.id) && /^[\w.^=-]{1,20}$/.test(a.sym) && ['bn', 'yh', 'vd'].includes(a.s)).slice(0, 40).map(a => ({ id: a.id, name: String(a.name || a.id).slice(0, 80), g: String(a.g || 'custom').slice(0, 10), custom: 1, s: a.s, sym: a.sym, ...(a.cur ? { cur: String(a.cur).slice(0, 2) } : {}) }));
  const A = [...base.A, ...custom.filter(c => !base.A.some(a => a.id === c.id))], wl = (Array.isArray(j.wl) ? j.wl : base.wl).filter(id => A.some(a => a.id === id)).slice(0, 60); return { A, custom, wl } }

// Khung giá cho biểu đồ. Khóa phải khớp keyOf() trong cloud/login.js
const BN = 'https://data-api.binance.vision/api/v3/klines', YH = 'https://query1.finance.yahoo.com/v8/finance/chart/', VD = 'https://dchart-api.vndirect.com.vn/dchart/history';
async function charts(A, vn, F) {
  const px = {}, jobs = [], miss = []; const add = (key, url, f, o = {}) => jobs.push(async () => { try { px[key] = f(await F.get(url, { ttl: 1000, timeout: 20000, ...o })) } catch (e) { miss.push(e.message) } });
  const vd = (sym, days, res) => { const now = Math.floor(Date.now() / 1000); add(`vd:${sym}:${res}`, `${VD}?symbol=${sym}&resolution=${res}&from=${now - days * 86400}&to=${now}`, j => { if (j.s !== 'ok') throw new Error('no_data'); return { s: 'ok', t: j.t, o: j.o, h: j.h, l: j.l, c: j.c } }) };
  for (const a of A) {
    if (a.s === 'bn') for (const [iv, n] of [['5m', 288], ['1h', 720], ['1d', 365], ['1w', 260]]) { const u = `${BN}?symbol=${a.sym}&interval=${iv}&limit=${n}`; add(u, u, d => d.map(k => k.slice(0, 5).map(Number))) }
    else if (a.s === 'vd') { vd(a.sym, 1830, 'D'); vd(a.sym, 4, '5') }
    else for (const [r, i] of [['1d', '5m'], ['1mo', '1d'], ['1y', '1d'], ['5y', '1wk']]) { const u = `${YH}${encodeURIComponent(a.sym)}?range=${r}&interval=${i}`; add(u, u, d => { const c = d.chart.result[0], q = c.indicators.quote[0]; return { chart: { result: [{ timestamp: c.timestamp, indicators: { quote: [{ open: q.open, high: q.high, low: q.low, close: q.close }] } }] } } }) }
  }
  vn.filter(s => !A.some(a => a.sym === s)).forEach(s => vd(s, 370, 'D'));
  await F.pool(jobs, 5, j => j()); return { px: slim(px), miss: miss.length, all: jobs.length };
}
// Giá nhiều năm để tính sức chịu cú sốc NGAY TRÊN điện thoại, vì danh mục không rời máy. Mã ngoài danh sách theo dõi lưu thưa theo tuần, thêm đúng các ngày mốc.
async function histories(A, vn, F, S, X, EP) {
  const h = {}, marks = EP.flatMap(e => [e.a, e.b]), rnd = l => l.map(([d, v]) => [d, +v.toPrecision(5)]);
  const thin = s => { const keep = new Set(); marks.forEach(m => { let k = -1; s.forEach((r, i) => { if (r[0] <= m) k = i }); if (k >= 0) keep.add(k) }); return s.filter((r, i) => keep.has(i) || (s.length - 1 - i) % 5 === 0) };
  const job = (k, f, full) => async () => { try { const s = await f(); h[k] = rnd(full ? s : thin(s)) } catch { } };
  const jobs = A.map(a => a.s === 'vd' ? job('vd:' + a.sym, () => F.vnPrice(a.sym, 10), true) : job('yh:' + (a.s === 'bn' ? a.sym.replace(/USDT$/, '') + '-USD' : a.sym), () => F.yahoo(a.s === 'bn' ? a.sym.replace(/USDT$/, '') + '-USD' : a.sym), true));
  vn.filter(s => !A.some(a => a.sym === s)).forEach(s => jobs.push(job('vd:' + s, () => F.vnPrice(s, 10), false)));
  const vol = {}; [...new Set([...A.filter(a => a.s === 'vd' && a.sym !== 'VNINDEX').map(a => a.sym), ...vn])].forEach(s => jobs.push(async () => { try { const v = X.mean((await F.vnd(`stock_prices?q=code:${s}&size=20&sort=date:desc`, { ttl: 36e5 })).map(r => r.nmVolume)); if (v > 0) vol[s] = Math.round(v) } catch { } }));
  await F.pool(jobs, 5, j => j()); for (const id of ['VNI', 'SPX', 'BTC']) h['s:' + id] = rnd(S.series(id)); return { h, vol };
}
const wrap = f => `(function(){const module={exports:{}},exports=module.exports,require=n=>D[n];\n${fs.readFileSync(path.join(ROOT, 'lib', f), 'utf8')}\n;return module.exports})()`;
function icon(n) { // biểu tượng app: nền chuyển màu, ngôi sao bốn cánh
  const Z = require('zlib'), raw = Buffer.alloc((n * 4 + 1) * n), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, dx = Math.abs(u - .5), dy = Math.abs(v - .5), star = Math.sqrt(dx) + Math.sqrt(dy) < .56, c = star ? [255, 255, 255] : u + v < 1 ? mix([79, 216, 255], [120, 110, 250], u + v) : mix([120, 110, 250], [255, 138, 190], u + v - 1), o = y * (n * 4 + 1) + 1 + x * 4; raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; raw[o + 3] = 255 }
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(Z.crc32(b)); return Buffer.concat([l, b, c]) }, H = Buffer.alloc(13); H.writeUInt32BE(n, 0); H.writeUInt32BE(n, 4); H[8] = 8; H[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('IDAT', Z.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function site(data) {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync(PUB, OUT, { recursive: true });
  const src = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'), js = [...src.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]), css = [...src.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => m[1]), body = src.slice(src.indexOf('<body>') + 6, src.indexOf('</body>')).replace(/<script[^>]*><\/script>/g, '').trim();
  fs.writeFileSync(path.join(OUT, 'calc.js'), `/* Tính sức chịu cú sốc ngay trên máy người dùng, dùng chung mã với bản máy tính */\nwindow.FSCALC=D=>{D['./stats']=${wrap('stats.js')};return ${wrap('fragility.js')}};\n`);
  fs.copyFileSync(path.join(__dirname, 'login.js'), path.join(OUT, 'login.js')); fs.copyFileSync(path.join(__dirname, 'login.css'), path.join(OUT, 'login.css'));
  fs.writeFileSync(path.join(OUT, 'index.html'), fs.readFileSync(path.join(__dirname, 'login.html'), 'utf8').replace('<!--CSS-->', () => css.map(c => `<link rel="stylesheet" href="${c}">`).join('')).replace('<!--APP-->', () => `<template id="app" data-js="${['calc.js', ...js].join(' ')}">${body}</template>`));
  fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({ name: 'Finance-skill', short_name: 'Finance', lang: 'vi', start_url: './', scope: './', display: 'standalone', background_color: '#05070f', theme_color: '#05070f', icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));
  for (const n of [180, 192, 512]) fs.writeFileSync(path.join(OUT, `icon-${n}.png`), icon(n));
  fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n'); fs.writeFileSync(path.join(OUT, '.nojekyll'), ''); fs.writeFileSync(path.join(OUT, 'data.enc'), data);
}
async function main() {
  const old = fs.existsSync(STATE) ? fs.readFileSync(STATE) : null; let salt = K.saltOf(old) || K.newSalt(), key = K.derive(USER, PASS, salt);
  if (old) try { fs.writeFileSync(path.join(HOME, 'finance.db'), K.open(old, key)); log('Đã mở dữ liệu lần trước') } catch { log('Mật khẩu đã đổi hoặc dữ liệu cũ hỏng: bắt đầu lại từ đầu'); salt = K.newSalt(); key = K.derive(USER, PASS, salt) }
  const base = appLists(), W = watchList(process.env.FS_WATCH, base), L = p => require('../lib/' + p);
  const agent = L('agent'), gil = L('gil'), M = L('macro'), S = L('store'), F = L('fetcher'), X = L('stats'), C = L('causal'), D = L('detective'), FR = L('fragility'), plan = L('plan');
  const own = W.wl.map(id => W.A.find(a => a.id === id)), vnOwn = own.filter(a => a.g === 'vn' && /^[A-Z0-9]{3}$/.test(a.sym)).map(a => a.sym);
  agent.setProfile(own.map(a => `${a.id} (${a.name})`), vnOwn);
  await limit(agent.run(), 120000); log('Giá và tin:', agent.state.assets.length, 'tài sản,', agent.state.newsCount, 'tin'); if (!agent.state.updated) throw new Error('Không lấy được giá');
  await limit(gil.cycle(true), 240000); const okN = M.snapshot().items.filter(i => i.value != null).length; log('Chỉ số vĩ mô:', okN, '/', M.I.length); if (okN < 10) throw new Error('Quá ít chỉ số, giữ nguyên trang cũ');
  const [ch, hs] = [await charts(W.A, base.vn, F), await histories(W.A, base.vn, F, S, X, FR.EP)]; log('Biểu đồ:', ch.all - ch.miss, '/', ch.all, '· lịch sử:', Object.keys(hs.h).length);
  await limit(agent.idle(), 330000); await limit(Promise.resolve(plan.tick()), 330000); log('Claude:', agent.state.llmStatus, '· kế hoạch:', plan.view().by, plan.view().err);
  const det = {}; for (const s of vnOwn.slice(0, 15)) try { const r = await limit(D.investigate(s), 60000); if (r && r.ok) det[s] = r } catch { } log('Hồ sơ cổ phiếu:', Object.keys(det).length);
  const text = {}; for (const u of [...fs.readFileSync(path.join(PUB, 'app.js'), 'utf8').matchAll(/'(https:[^']+(?:\.rss|\.html|\/rss\/)|https:\/\/api\.alternative\.me[^']+)'/g)].map(m => m[1])) try { text[u] = await F.get(u, { type: 'text' }) } catch { }
  const { lastPayload, ...pub } = agent.state, api = async (a, j = {}) => JSON.parse(JSON.stringify(await gil.api(a, j)));
  const chain = {}; for (const s of C.SHOCKS) for (const d of [1, -1]) chain[s.id + d] = await api('chain', { id: s.id, dir: d });
  const bundle = { v: 1, at: Date.now(), next: +process.env.FS_EVERY_MIN || 60, custom: W.custom, wl: W.wl, agent: pub, gil: { snapshot: { ...await api('snapshot'), busy: false }, notices: await api('notices'), plan: { ...await api('plan'), busy: false }, backtest: await api('backtest'), advice: await api('advice') }, chain, det, px: ch.px, text, hist: hs.h, vol: hs.vol };
  const data = K.seal(Buffer.from(JSON.stringify(bundle)), key, salt); site(data);
  S.close(); const db = fs.readFileSync(path.join(HOME, 'finance.db')); fs.mkdirSync(path.dirname(STATE), { recursive: true }); fs.writeFileSync(STATE, K.seal(db, key, salt));
  log(`Xong. Gói dữ liệu ${(data.length / 1e6).toFixed(2)} MB`);
}
if (require.main === module) main().then(() => 0, e => { console.error('Lỗi:', e.message); return 1 }).then(c => { try { require('../lib/store').close() } catch { } try { fs.rmSync(HOME, { recursive: true, force: true }) } catch { } process.exit(c) });
else module.exports = { watchList, appLists, icon };
