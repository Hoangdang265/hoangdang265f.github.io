// GIL Intelligence: danh mục chỉ số, thu thập, chấm trạng thái. Số nào không có nguồn tự động thì để người dùng nhập kèm nguồn, app không tự điền.
const LEARN = require('./explain').IND;
const S = require('./store'), F = require('./fetcher'), X = require('./stats');
const FRED = id => 'https://fred.stlouisfed.org/series/' + id, YH = s => 'https://finance.yahoo.com/quote/' + encodeURIComponent(s);
const GROUPS = [['liq', 'Thanh khoản toàn cầu'], ['vn', 'Việt Nam'], ['fx', 'Tiền tệ'], ['com', 'Hàng hóa'], ['eq', 'Chứng khoán Việt Nam'], ['re', 'Bất động sản'], ['pol', 'Chính sách'], ['geo', 'Địa chính trị'], ['sys', 'Rủi ro hệ thống']];

/* bad: 'high' cao là xấu, 'low' thấp là xấu, '' không chấm. by: 'level' xếp hạng theo mức, 'chg' theo thay đổi 4 tuần.
   mode: 'log' đổi theo %, 'diff' đổi theo hiệu số. age: quá số ngày này thì báo dữ liệu cũ. k: hệ số đổi đơn vị khi hiển thị. */
const I = [
  { id: 'NETLIQ', g: 'liq', n: 'Thanh khoản ròng USD', u: 'tỷ USD', k: 1e-3, bad: 'low', by: 'chg', mode: 'log', age: 14, url: FRED('WALCL'), why: 'Bảng cân đối Fed trừ tài khoản Kho bạc (TGA) và reverse repo. Giảm nhanh nghĩa là tiền USD trong hệ thống bớt đi.' },
  { id: 'WALCL', g: 'liq', n: 'Bảng cân đối Fed', u: 'tỷ USD', k: 1e-3, bad: 'low', by: 'chg', mode: 'log', age: 14, fred: 'WALCL', why: 'Fed mua hay bán bớt tài sản.' },
  { id: 'ECB', g: 'liq', n: 'Bảng cân đối ECB', u: 'tỷ EUR', k: 1e-3, bad: 'low', by: 'chg', mode: 'log', age: 18, fred: 'ECBASSETSW', why: 'Thanh khoản khu vực đồng euro.' },
  { id: 'BOJ', g: 'liq', n: 'Bảng cân đối BoJ', u: 'nghìn tỷ JPY', k: 1e-4, bad: 'low', by: 'chg', mode: 'log', age: 75, fred: 'JPNASSETS', why: 'Nhật là nguồn vốn vay giá rẻ của thế giới.' },
  { id: 'CNRES', g: 'liq', n: 'Dự trữ ngoại hối Trung Quốc', u: 'tỷ USD', k: 1e-3, bad: 'low', by: 'chg', mode: 'log', age: 120, fred: 'TRESEGCNM052N', why: 'Số thay thế: chưa có nguồn miễn phí, ổn định cho bảng cân đối PBoC.' },
  { id: 'M2US', g: 'liq', n: 'M2 của Mỹ', u: 'tỷ USD', k: 1, bad: 'low', by: 'chg', mode: 'log', age: 75, fred: 'M2SL', why: 'Lượng tiền rộng của Mỹ.' },
  { id: 'EFFR', g: 'liq', n: 'Lãi suất Fed hiệu dụng', u: '%', k: 1, bad: 'high', by: 'level', mode: 'diff', age: 7, fred: 'DFF', why: 'Giá của tiền USD ngắn hạn.' },
  { id: 'US10Y', g: 'liq', n: 'Lợi suất Mỹ 10 năm', u: '%', k: 1, bad: 'high', by: 'level', mode: 'diff', age: 7, fred: 'DGS10', why: 'Mốc chiết khấu cho tài sản toàn cầu.' },

  { id: 'VN_CREDIT', g: 'vn', n: 'Tăng trưởng tín dụng từ đầu năm', u: '%', k: 1, man: 1, age: 45, hint: 'Ngân hàng Nhà nước, Cục Thống kê' },
  { id: 'VN_M2Y', g: 'vn', n: 'Tăng trưởng M2 từ đầu năm', u: '%', k: 1, man: 1, age: 45, hint: 'Ngân hàng Nhà nước, Cục Thống kê' },
  { id: 'VN_OMO', g: 'vn', n: 'OMO bơm (+) / hút (−) ròng tuần', u: 'tỷ đồng', k: 1, man: 1, age: 10, hint: 'Kết quả đấu thầu thị trường mở trên sbv.gov.vn' },
  { id: 'VN_ON', g: 'vn', n: 'Lãi suất liên ngân hàng qua đêm', u: '%', k: 1, man: 1, age: 10, hint: 'sbv.gov.vn, mục lãi suất liên ngân hàng' },
  { id: 'VN_REFI', g: 'vn', n: 'Lãi suất tái cấp vốn', u: '%', k: 1, man: 1, age: 400, hint: 'Quyết định của NHNN' },
  { id: 'VN_CPI', g: 'vn', n: 'CPI so với cùng kỳ', u: '%', k: 1, man: 1, age: 45, hint: 'nso.gov.vn' },
  { id: 'WB_GDP', g: 'vn', n: 'Tăng trưởng GDP (năm)', u: '%', k: 1, bad: '', mode: 'diff', age: 740, wb: 'NY.GDP.MKTP.KD.ZG', why: 'World Bank, số năm.' },
  { id: 'WB_RES', g: 'vn', n: 'Dự trữ ngoại hối (cả vàng)', u: 'tỷ USD', k: 1e-9, bad: '', mode: 'log', age: 740, wb: 'FI.RES.TOTL.CD', why: 'World Bank, số cuối năm. Bộ đệm bảo vệ tỷ giá.' },
  { id: 'WB_CREDIT', g: 'vn', n: 'Tín dụng tư nhân / GDP', u: '%', k: 1, bad: '', mode: 'diff', age: 740, wb: 'FS.AST.PRVT.GD.ZS', why: 'World Bank. Số mới nhất đã cũ, chỉ dùng để biết mức nợ nền.' },

  { id: 'DXY', g: 'fx', n: 'Chỉ số USD (DXY)', u: '', k: 1, bad: 'high', by: 'level', mode: 'log', age: 6, yh: 'DX-Y.NYB', why: 'USD mạnh gây áp lực lên VND và hàng hóa.' },
  { id: 'USDVND', g: 'fx', n: 'USD/VND', u: '₫', k: 1, bad: 'high', by: 'chg', mode: 'log', age: 6, yh: 'USDVND=X', why: 'Tăng nhanh nghĩa là VND mất giá nhanh.' },
  { id: 'USDCNY', g: 'fx', n: 'USD/CNY', u: '', k: 1, bad: 'high', by: 'chg', mode: 'log', age: 6, yh: 'CNY=X', why: 'Nhân dân tệ yếu gây sức ép cạnh tranh lên VND.' },
  { id: 'USDJPY', g: 'fx', n: 'USD/JPY', u: '', k: 1, bad: 'low', by: 'chg', mode: 'log', age: 6, yh: 'USDJPY=X', why: 'Yên tăng đột ngột (tỷ giá này giảm nhanh) dễ kéo theo bán tháo do đóng vị thế vay yên.' },

  { id: 'GOLD', g: 'com', n: 'Vàng', u: 'USD/oz', k: 1, bad: 'high', by: 'chg', mode: 'log', age: 6, yh: 'GC=F', why: 'Tăng nhanh thường đi cùng lo ngại rủi ro.' },
  { id: 'OIL', g: 'com', n: 'Dầu Brent', u: 'USD/thùng', k: 1, bad: 'high', by: 'chg', mode: 'log', age: 6, yh: 'BZ=F', why: 'Nguồn lạm phát chi phí đẩy.' },
  { id: 'COPPER', g: 'com', n: 'Đồng', u: 'USD/lb', k: 1, bad: 'low', by: 'chg', mode: 'log', age: 6, yh: 'HG=F', why: 'Thước đo nhu cầu công nghiệp.' },
  { id: 'STEEL', g: 'com', n: 'Thép cuộn cán nóng (Mỹ)', u: 'USD/tấn ngắn', k: 1, bad: 'low', by: 'chg', mode: 'log', age: 10, yh: 'HRC=F', why: 'Giá thép tại Mỹ, có thể lệch với giá thép ở Việt Nam.' },

  { id: 'VNI', g: 'eq', n: 'VN-Index', u: 'điểm', k: 1, bad: 'low', by: 'chg', mode: 'log', age: 6, vp: 'VNINDEX', why: '' },
  { id: 'VNPE', g: 'eq', n: 'P/E VN-Index', u: 'lần', k: 1, bad: 'high', by: 'level', mode: 'log', age: 6, vr: 'PRICE_TO_EARNINGS', why: 'Định giá so với lịch sử 5 năm. P/E thấp chưa chắc rẻ nếu lợi nhuận đang ở đỉnh.' },
  { id: 'VNPB', g: 'eq', n: 'P/B VN-Index', u: 'lần', k: 1, bad: 'high', by: 'level', mode: 'log', age: 6, vr: 'PRICE_TO_BOOK', why: 'Ít bị méo bởi chu kỳ lợi nhuận hơn P/E.' },
  { id: 'VNTURN', g: 'eq', n: 'Giá trị khớp lệnh HOSE (TB 20 phiên)', u: 'tỷ đồng', k: 1e-9, bad: 'low', by: 'level', mode: 'log', age: 6, why: 'Thanh khoản cạn làm giá dễ gãy khi có lệnh bán lớn.' },
  { id: 'VNFOR', g: 'eq', n: 'Khối ngoại mua/bán ròng 20 phiên', u: 'tỷ đồng', k: 1e-9, bad: 'low', by: 'level', mode: 'diff', age: 6, why: 'Tổng 20 phiên trên HOSE.' },

  { id: 'PROPREL', g: 're', n: 'Cổ phiếu BĐS so với VN-Index', u: 'điểm (gốc 100)', k: 1, bad: 'low', by: 'chg', mode: 'log', age: 6, why: 'Rổ chia đều VHM, KDH, NLG, DXG, NVL, PDR. Rổ gồm mã còn niêm yết nên có lệch lạc sống sót.' },
  { id: 'VN_MORT', g: 're', n: 'Lãi suất vay mua nhà thả nổi', u: '%', k: 1, man: 1, age: 60, hint: 'Biểu lãi suất của ngân hàng bạn quan tâm' },
  { id: 'VN_RECRED', g: 're', n: 'Tăng trưởng tín dụng bất động sản', u: '%', k: 1, man: 1, age: 100, hint: 'NHNN, Bộ Xây dựng' },
  { id: 'VN_BOND', g: 're', n: 'TPDN bất động sản đáo hạn 12 tháng tới', u: 'tỷ đồng', k: 1, man: 1, age: 60, hint: 'HNX, VBMA, FiinRatings' },

  { id: 'VN_PUBINV', g: 'pol', n: 'Giải ngân đầu tư công so với kế hoạch', u: '%', k: 1, man: 1, age: 45, hint: 'Bộ Tài chính' },
  { id: 'EPU', g: 'geo', n: 'Bất định chính sách Mỹ (TB 20 ngày)', u: 'điểm', k: 1, bad: 'high', by: 'level', mode: 'log', age: 10, why: 'Chỉ số đếm từ khóa trên báo Mỹ, dùng thay cho căng thẳng chính trị và thương mại.' },

  { id: 'VIX', g: 'sys', n: 'VIX', u: 'điểm', k: 1, bad: 'high', by: 'level', mode: 'log', age: 6, yh: '^VIX', why: 'Giá bảo hiểm cho cổ phiếu Mỹ.' },
  { id: 'HY', g: 'sys', n: 'Chênh lệch trái phiếu rủi ro cao Mỹ', u: '%', k: 1, bad: 'high', by: 'level', mode: 'diff', age: 8, fred: 'BAMLH0A0HYM2', why: 'Giãn nhanh là dấu hiệu tín dụng căng. Nguồn chỉ cho 3 năm lịch sử.' },
  { id: 'NFCI', g: 'sys', n: 'Điều kiện tài chính Mỹ (NFCI)', u: '', k: 1, bad: 'high', by: 'level', mode: 'diff', age: 16, fred: 'NFCI', why: 'Trên 0 là chặt hơn trung bình lịch sử.' },
  { id: 'CURVE', g: 'sys', n: 'Lợi suất Mỹ 10 năm trừ 2 năm', u: 'điểm %', k: 1, bad: 'low', by: 'level', mode: 'diff', age: 7, fred: 'T10Y2Y', why: 'Âm rồi dốc lên trở lại từng xuất hiện trước nhiều đợt suy thoái Mỹ.' },
  { id: 'CORR', g: 'sys', n: 'Tương quan trung bình các tài sản (60 phiên)', u: '', k: 1, bad: 'high', by: 'level', mode: 'diff', age: 8, why: 'VN-Index, S&P 500, Bitcoin, đồng, dầu. Càng cao thì đa dạng hóa càng kém tác dụng.' },
  { id: 'VN_MARGIN', g: 'sys', n: 'Dư nợ cho vay ký quỹ toàn thị trường', u: 'tỷ đồng', k: 1, man: 1, age: 110, hint: 'Tổng hợp báo cáo tài chính quý các công ty chứng khoán' },
];
// Chuỗi phụ, không hiện trên bảng nhưng dùng cho kiểm tra chuỗi hệ quả
const EXTRA = [['TGA', 'fred', 'WTREGEN'], ['RRP', 'fred', 'RRPONTSYD'], ['T5YIE', 'fred', 'T5YIE'], ['US2Y', 'fred', 'DGS2'], ['EPUD', 'fred', 'USEPUINDXD'], ['SPX', 'yh', '^GSPC'], ['BTC', 'yh', 'BTC-USD']];
const BASKET = { PROP: ['VHM', 'KDH', 'NLG', 'DXG', 'NVL', 'PDR'], BANK: ['VCB', 'BID', 'CTG', 'TCB', 'MBB', 'ACB'], OILGAS: ['GAS', 'PVD', 'PVS'], AIR: ['VJC', 'HVN'], STEELVN: ['HPG', 'HSG', 'NKG'] };
const SEED = [['VN_CREDIT', '2026-11-20', 13.63, 'Bnews, "Ngân hàng Việt Nam 2026" (theo dữ liệu tab Động thái, nghiên cứu 23/12/2026)'], ['VN_CPI', '2026-11-30', 4.41, 'CafeBiz 9/12/2026 dẫn số liệu Chính phủ (theo dữ liệu tab Động thái)']];

const back = y => F.iso(Date.now() - y * 365.25 * 864e5);
const st = { running: false, at: null, errs: [] };
async function task(id, hours, src, fn, force) {
  const l = S.getLog(id); if (!force && l.ok_at && Date.now() - l.ok_at < hours * 36e5) return;
  if (!force && l.err && l.err_at && Date.now() - l.err_at < 6e5) return; // nguồn vừa lỗi: chờ 10 phút
  try { const rows = await fn(); if (!rows.length) throw new Error('Nguồn trả về rỗng'); S.putSeries(id, rows, src); S.logOk(id) } catch (e) { S.logErr(id, e.message || e) }
}
/* Rổ chia đều: trung bình lợi suất ngày của các mã có giá ở cả hai phiên */
function basket(list) {
  const ds = [...new Set(list.flatMap(s => s.map(r => r[0])))].sort(), ms = list.map(s => new Map(s)); let v = 100; const out = [[ds[0], 100]];
  for (let i = 1; i < ds.length; i++) { const r = ms.map(m => m.has(ds[i]) && m.has(ds[i - 1]) ? m.get(ds[i]) / m.get(ds[i - 1]) - 1 : null).filter(x => x != null); if (r.length) v *= 1 + X.mean(r); out.push([ds[i], v]) }
  return out;
}
const roll = (s, n, f) => s.slice(n - 1).map((r, i) => [r[0], f(s.slice(i, i + n).map(x => x[1]))]);
function derive() {
  const g = id => S.series(id), put = (id, rows) => { if (rows.length) { S.putSeries(id, rows, 'app tính'); S.logOk(id) } };
  const w = g('WALCL'), t = g('TGA'), r = g('RRP');
  put('NETLIQ', w.map(([d, v]) => { const a = X.asOf(t, d, 10), b = X.asOf(r, d, 10); return a == null || b == null ? null : [d, v - a - b * 1000] }).filter(Boolean));
  put('EPU', roll(g('EPUD'), 20, X.mean));
  const vni = g('VNI'), pr = g('PROP'); if (vni.length && pr.length) { const m = new Map(vni), j = pr.filter(x => m.has(x[0])); if (j.length) { const b = j[0][1] / m.get(j[0][0]); put('PROPREL', j.map(([d, v]) => [d, 100 * v / m.get(d) / b])) } }
  const as = ['VNI', 'SPX', 'BTC', 'COPPER', 'OIL'].map(g); if (as.every(a => a.length > 300)) {
    // Dùng lợi suất tuần gối ngày để giảm lệch múi giờ giữa các thị trường
    const ds = vni.map(x => x[0]).slice(-1500), rets = as.map(a => ds.map((d, i) => { if (i < 5) return null; const p = X.asOf(a, ds[i - 5], 7), q = X.asOf(a, d, 7); return p > 0 && q > 0 ? Math.log(q / p) : null }));
    const out = []; for (let i = 65; i < ds.length; i++) { const c = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) { const x = [], y = []; for (let k = i - 59; k <= i; k++) if (rets[a][k] != null && rets[b][k] != null) { x.push(rets[a][k]); y.push(rets[b][k]) } const v = X.corr(x, y); if (v != null) c.push(v) } if (c.length) out.push([ds[i], +X.mean(c).toFixed(4)]) }
    put('CORR', out);
  }
}
async function refresh(force = false) {
  if (st.running) return false; st.running = true;
  try {
    if (!S.kvGet('seeded')) { SEED.forEach(([id, d, v, src]) => S.putSeries(id, [[d, v]], src)); S.kvSet('seeded', 1) }
    const from = back(11), jobs = [];
    [...I.map(x => [x.id, x]), ...EXTRA.map(([id, k, v]) => [id, { [k]: v }])].forEach(([id, x]) => {
      if (x.fred) jobs.push(() => task(id, 6, 'FRED ' + x.fred, () => F.fred(x.fred, from), force));
      if (x.yh) jobs.push(() => task(id, .5, 'Yahoo Finance ' + x.yh, () => F.yahoo(x.yh), force));
      if (x.vp) jobs.push(() => task(id, .5, 'VNDIRECT ' + x.vp, () => F.vnPrice(x.vp), force));
      if (x.vr) jobs.push(() => task(id, 6, 'VNDIRECT ' + x.vr, async () => (await F.vnd(`ratios?q=code:VNINDEX~ratioCode:${x.vr}~reportDate:gte:${back(10)}&size=3000&sort=reportDate:desc`)).map(r => [r.reportDate, r.value]).reverse(), force));
      if (x.wb) jobs.push(() => task(id, 72, 'World Bank ' + x.wb, async () => { const j = await F.get(`https://api.worldbank.org/v2/country/VNM/indicator/${x.wb}?format=json&per_page=60`); return j[1].filter(r => r.value != null).map(r => [r.date + '-12-31', r.value]).reverse() }, force));
    });
    jobs.push(() => task('VNTURN', 1, 'VNDIRECT', async () => { const r = (await F.vnd(`vnmarket_prices?q=code:VNINDEX~date:gte:${back(10)}&size=3000&sort=date:desc`)).map(x => [x.date, x.nmValue]).reverse().filter(x => x[1] > 0); S.putSeries('VNTURND', r, 'VNDIRECT'); return roll(r, 20, X.mean) }, force));
    jobs.push(() => task('VNFOR', 1, 'VNDIRECT', async () => { const r = (await F.vnd(`foreigns?q=code:VNINDEX~tradingDate:gte:${back(10)}&size=3000&sort=tradingDate:desc`)).map(x => [x.tradingDate, x.netVal]).reverse(); let c = 0; S.putSeries('FORCUM', r.map(([d, v]) => [d, c += v]), 'VNDIRECT'); return roll(r, 20, a => a.reduce((s, x) => s + x, 0)) }, force));
    Object.entries(BASKET).forEach(([id, l]) => jobs.push(() => task(id, 6, 'VNDIRECT, rổ ' + l.join(' '), async () => basket((await Promise.all(l.map(s => F.vnPrice(s).catch(() => [])))).filter(s => s.length > 100)), force)));
    await F.pool(jobs, 6, j => j()); derive(); st.at = Date.now(); return true;
  } finally { st.running = false }
}
// Chấm một chỉ số: thay đổi 4 tuần, thứ hạng trong 5 năm, trạng thái
function grade(x, s, today = F.iso(Date.now())) {
  if (!s.length) return { state: 'none' };
  const [d, v] = s.at(-1), age = X.day(today) - X.day(d), mode = x.mode || 'diff', p4 = X.asOf(s, X.addDays(d, -28), x.age > 60 ? 45 : 12);
  const ch = p4 == null || x.age > 400 ? null : mode === 'log' && p4 > 0 && v > 0 ? v / p4 - 1 : v - p4, stale = age > x.age;
  let pr = null; const h = s.filter(r => r[0] >= X.addDays(d, -1826));
  if (x.bad && h.length >= 50) {
    if (x.by === 'level') pr = X.pctRank(h.map(r => r[1]), v);
    else if (ch != null) { const c = h.map(r => { const q = X.asOf(s, X.addDays(r[0], -28), x.age > 60 ? 45 : 12); return q == null ? null : mode === 'log' ? r[1] / q - 1 : r[1] - q }).filter(z => z != null); pr = X.pctRank(c, ch) }
  }
  const risk = pr == null ? null : x.bad === 'high' ? pr : 1 - pr;
  return { date: d, value: v, chg: ch, mode, age, stale, pr, risk, years: +((X.day(d) - X.day(h[0][0])) / 365.25).toFixed(1), state: stale ? 'stale' : risk == null ? 'info' : risk >= .95 ? 'stress' : risk >= .8 ? 'watch' : 'ok' };
}
const thin = (s, n = 130) => s.length <= n ? s : s.filter((_, i) => (s.length - 1 - i) % Math.ceil(s.length / n) === 0);
function snapshot() {
  const items = I.map(x => { const s = S.series(x.id, back(6)), l = S.getLog(x.id), row = x.man ? S.lastRow(x.id) : null;
    return { id: x.id, g: x.g, n: x.n, u: x.u, k: x.k, by: x.by, bad: x.bad || '', man: x.man || 0, hint: x.hint, why: x.why || '', learn: LEARN[x.id] || null, url: x.url || (x.fred ? FRED(x.fred) : x.yh ? YH(x.yh) : x.wb ? 'https://data.worldbank.org/indicator/' + x.wb + '?locations=VN' : ''), src: row ? row.src : '', err: l.err || '', ...grade(x, s), spark: thin(s.filter(r => r[0] >= back(x.age > 400 ? 12 : 1.05))) } });
  return { at: st.at, running: st.running, groups: GROUPS, items };
}
function setManual({ id, date, value, src }) {
  const x = I.find(i => i.id === id && i.man); if (!x) return { ok: false, err: 'Chỉ số này không nhập tay được.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || Number.isNaN(Date.parse(date)) || date > F.iso(Date.now() + 864e5)) return { ok: false, err: 'Ngày số liệu chưa đúng.' };
  if (value === '' || value == null || !Number.isFinite(+value)) return { ok: false, err: 'Giá trị phải là số.' };
  if (!String(src || '').trim()) return { ok: false, err: 'Hãy ghi nguồn của số liệu.' };
  S.dropObs(id, date); S.putSeries(id, [[date, +value]], String(src).trim().slice(0, 300)); return { ok: true };
}
module.exports = { refresh, snapshot, setManual, grade, basket, state: st, I, GROUPS, BASKET };
