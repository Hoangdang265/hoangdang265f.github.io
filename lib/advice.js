// Sau mỗi trạng thái giá thì chuyện gì từng xảy ra: chạy ĐÚNG public/rules.js trên giá tuần cũ, mỗi tuần chỉ thấy tối đa 5 năm giá trước đó.
// Tiêu chí chốt trước khi xem kết quả: so với mức bình thường của CHÍNH mã đó sau 13 và 52 tuần. Lưu riêng ở kv 'backtest-state'.
const crypto = require('crypto');
const F = require('./fetcher'), X = require('./stats'), S = require('./store'), L = require('./forecast'), R = require('../public/rules');
const LOOK = 261, MIN_LOOK = 104, YEARS = 20, HZ = { '3 tháng': 13, '12 tháng': 52 }, MIN_W = 12;
const Y = (id, n, g, sym) => ({ id, n, g, sym }), V = l => l.split(' ').map(s => ({ id: s, n: s, g: 'vn', sym: s, vn: 1 }));
const UNI = [Y('BTC', 'Bitcoin', 'coin', 'BTC-USD'), Y('ETH', 'Ethereum', 'coin', 'ETH-USD'), Y('BNB', 'BNB', 'coin', 'BNB-USD'), Y('XRP', 'XRP', 'coin', 'XRP-USD'), Y('SOL', 'Solana', 'coin', 'SOL-USD'),
  Y('SPX', 'S&P 500', 'us', '^GSPC'), Y('NDX', 'Nasdaq', 'us', '^IXIC'), Y('DJI', 'Dow Jones', 'us', '^DJI'), Y('AAPL', 'Apple', 'us', 'AAPL'), Y('MSFT', 'Microsoft', 'us', 'MSFT'), Y('NVDA', 'Nvidia', 'us', 'NVDA'),
  Y('KOSPI', 'KOSPI', 'asia', '^KS11'), Y('N225', 'Nikkei 225', 'asia', '^N225'), Y('SEC', 'Samsung', 'asia', '005930.KS'), Y('TYO', 'Toyota', 'asia', '7203.T'), Y('GOLD', 'Vàng', 'fx', 'GC=F'),
  { id: 'VNI', n: 'VN-Index', g: 'vn', sym: 'VNINDEX', vn: 1 }, ...V('VCB FPT VNM HPG VIC VHM BID CTG TCB MBB VPB ACB STB MWG MSN GAS SSI HDB SHB PLX SAB GVR VJC VRE NVL PDR DXG KBC HAG DGC')];
const sig = () => crypto.createHash('sha1').update([R.analyze, R.rsi, R.sma].map(String).join()).digest('hex').slice(0, 10);

async function weekly(a) {
  const now = Math.floor(Date.now() / 36e5) * 3600; let b;
  if (a.vn) b = await F.vnPrice(a.sym, YEARS);
  else { const j = await F.get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(a.sym)}?period1=${now - YEARS * 31557600}&period2=${now}&interval=1d`, { ttl: 6e5, timeout: 25000 }), c = j.chart.result[0], q = c.indicators.quote[0].close; b = c.timestamp.map((t, i) => [F.iso((t + (c.meta.gmtoffset || 0)) * 1000), q[i]]).filter(r => r[1] > 0) }
  const m = new Map(); b.forEach(([d, v]) => m.set(Math.floor((X.day(d) + 3) / 7), [d, v])); // tuần bắt đầu thứ hai, lấy giá cuối tuần
  return [...m.values()].slice(0, -1); // bỏ tuần đang chạy dở
}
// Mỗi tuần: trạng thái app sẽ hiện và khoảng giá 1 tháng trên thẻ danh mục.
function state(a, cl) {
  const x = R.analyze(a, cl.map(close => ({ close }))); if (!x) return null;
  const v = R.verdict({ a, e: { qty: 1 }, pl: null, price: x.last }, x, 0); return { x, lo: v.lo, hi: v.hi };
}
function walk(a, bars) {
  const cl = bars.map(r => r[1]), n = cl.length, sigs = [], rows = [], range = [];
  for (let i = MIN_LOOK - 1; i < n; i++) sigs[i] = state(a, cl.slice(Math.max(0, i - LOOK + 1), i + 1));
  for (const [h, w] of Object.entries(HZ)) {
    const all = []; for (let i = MIN_LOOK - 1; i + w < n; i++) { let low = cl[i]; for (let k = i + 1; k <= i + w; k++) low = Math.min(low, cl[k]); all.push({ i, r: Math.log(cl[i + w] / cl[i]), dd: low / cl[i] - 1 }) }
    if (all.length < w) continue; const rs = all.map(o => o.r), m = X.mean(rs), sd = X.sd(rs) || 1, up = rs.filter(r => r > 0).length / rs.length, dd = X.mean(all.map(o => o.dd));
    for (const o of all) rows.push({ id: a.id, g: a.g, h, tag: sigs[o.i].x.tag, trend: sigs[o.i].x.trend, date: bars[o.i][0], r: o.r, z: (o.r - m) / sd, up0: up, r0: m, dd: o.dd, dd0: dd });
  }
  for (let i = MIN_LOOK - 1; i + 4 < n; i++) range.push({ base_date: bars[i][0], base: cl[i], out: cl[i + 4], lo: sigs[i].lo, hi: sigs[i].hi });
  return { rows, range, dca: dca(cl, sigs) };
}
// Mỗi 4 tuần góp 1 phần. "Đều": mua ngay. "Canh xu hướng": chỉ mua khi giá trên trung bình 40 tuần, tiền chờ giữ nguyên và dồn vào lần mua kế tiếp.
function dca(cl, sigs) {
  const run = rule => { let cash = 0, u = 0, nav = 1, peak = 1, dd = 0, idle = 0, n = 0;
    for (let i = MIN_LOOK - 1; i < cl.length; i++) {
      if (i > MIN_LOOK - 1) { const v0 = cash + u * cl[i - 1]; if (v0 > 0) nav *= (cash + u * cl[i]) / v0; peak = Math.max(peak, nav); dd = Math.min(dd, nav / peak - 1) }
      if ((i - MIN_LOOK + 1) % 4 === 0) { cash += 1; if (!rule || sigs[i].x.trend) { u += cash / cl[i]; cash = 0 } }
      const v = cash + u * cl[i]; idle += cash / v; n++ }
    return { end: cash + u * cl.at(-1), dd, idle: idle / n } };
  const a = run(false), b = run(true); return { ratio: b.end / a.end, dd: a.dd, ddRule: b.dd, idle: b.idle };
}
// Trung bình theo đợt không chồng lấn; cộng thêm tương quan giữa hai đợt liền nhau vì kết quả vẫn gối sang đợt sau.
function test(rows, days) {
  const W = []; let end = ''; for (const r of rows) { if (r.date >= end) { W.push([]); end = X.addDays(r.date, days) } W.at(-1).push(r.z) }
  const w = W.map(X.mean), n = w.length, m = X.mean(w); let g0 = 0, g1 = 0; w.forEach((v, i) => { g0 += (v - m) ** 2; if (i) g1 += (v - m) * (w[i - 1] - m) });
  const e = 2.2 * Math.sqrt(Math.max(g0, g0 + g1) / Math.max(1, n - 1) / n); return { w: n, m, sign: n < MIN_W ? null : m - e > 0 ? 1 : m + e < 0 ? -1 : 0 };
}
function row(rows, h) {
  const r = [...rows].sort((a, b) => a.date < b.date ? -1 : 1), t = test(r, HZ[h] * 7);
  return { n: r.length, ids: new Set(r.map(x => x.id)).size, up: r.filter(x => x.r > 0).length / r.length, up0: X.mean(r.map(x => x.up0)), ex: Math.exp(X.mean(r.map(x => x.r - x.r0))) - 1, dd: X.mean(r.map(x => x.dd)), dd0: X.mean(r.map(x => x.dd0)), windows: t.w,
    verdict: t.sign == null ? 'wait' : !t.sign ? 'same' : t.sign > 0 ? 'higher' : 'lower' };
}
function report(L0) {
  const all = L0.flatMap(x => x.rows), table = [], groups = [];
  for (const h of Object.keys(HZ)) { const H = all.filter(r => r.h === h);
    for (const tag of [...new Set(H.map(r => r.tag))].sort()) table.push({ h, tag, ...row(H.filter(r => r.tag === tag), h) });
    for (const g of ['vn', 'us', 'asia', 'coin']) for (const trend of [true, false]) { const Q = H.filter(r => r.g === g && r.trend === trend); if (Q.length) groups.push({ h, g, trend, ...row(Q, h) }) } }
  const D = L0.map(x => ({ id: x.id, n: x.n, g: x.g, ...x.dca })), agg = l => ({ n: l.length, win: l.filter(d => d.ratio > 1).length, med: X.median(l.map(d => d.ratio)), dd: X.median(l.map(d => d.dd)), ddRule: X.median(l.map(d => d.ddRule)), idle: X.median(l.map(d => d.idle)) });
  return { table, groups, dca: { all: agg(D), by: ['vn', 'us', 'asia', 'coin'].map(g => [g, D.filter(d => d.g === g)]).filter(x => x[1].length).map(([g, l]) => ({ g, ...agg(l) })), assets: D }, range: L.summary(L0.flatMap(x => x.range), '1 tháng'), from: all.map(r => r.date).sort()[0], vnFrom: all.filter(r => r.g === 'vn').map(r => r.date).sort()[0] || null, count: L0.length };
}
let busy = null;
function run() {
  return busy ||= (async () => {
    const miss = [], out = (await F.pool(UNI, 5, async a => { try { const b = await weekly(a); if (b.length < MIN_LOOK + 60) throw new Error('lịch sử quá ngắn'); await new Promise(r => setImmediate(r)); return { id: a.id, n: a.n, g: a.g, ...walk(a, b) } } catch (e) { miss.push(a.n + ': ' + e.message); return null } })).filter(Boolean);
    if (!out.length) return { ok: false, err: 'Không tải được giá quá khứ. ' + miss.slice(0, 3).join('; ') };
    const j = { ...report(out), miss, at: Date.now(), sig: sig() }; S.kvSet('backtest-state', j); return { ok: true, ...j };
  })().finally(() => { busy = null });
}
const last = () => { const j = S.kvGet('backtest-state'); return j ? { ok: true, ...j, stale: j.sig !== sig() } : { ok: true, empty: true } };
module.exports = { run, last, walk, report, dca, test };
