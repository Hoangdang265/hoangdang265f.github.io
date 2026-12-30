// Black Swan Risk Monitor: đo mức dễ tổn thương của danh mục, KHÔNG dự đoán khi nào cú sốc xảy ra và không gán xác suất cho nó.
const S = require('./store'), F = require('./fetcher'), X = require('./stats');
const EP = [ // các giai đoạn thật; nơi mã chưa niêm yết thì dùng chỉ số cùng nhóm và ghi rõ
  { id: 'covid', n: 'COVID, 2 đến 3/2020', a: '2020-02-19', b: '2020-03-24' }, { id: 'vn22', n: 'Trái phiếu và bất động sản VN, 4 đến 11/2022', a: '2022-04-04', b: '2022-11-15' },
  { id: 'vn18', n: 'VN-Index sau đỉnh 2018', a: '2018-04-09', b: '2018-07-11' }, { id: 'cr22', n: 'Crypto và Fed tăng lãi suất, 2022', a: '2021-12-31', b: '2022-12-30' }];
// Cú sốc giả định theo nhóm tài sản, nặng hơn phần lớn lịch sử gần đây. Người dùng sửa được trên giao diện.
const HYPO = { vn: -.5, us: -.45, asia: -.45, coin: -.8, fx: -.15, custom: -.5 };
const PROXY = { vn: 'VNI', us: 'SPX', asia: 'SPX', coin: 'BTC', fx: null, custom: 'SPX' };
async function hist(h) { if (h.s === 'vd') return F.vnPrice(h.sym, 10); if (h.s === 'bn') return F.yahoo(h.sym.replace(/USDT$/, '') + '-USD'); return F.yahoo(h.sym) }
const ret = (s, a, b) => { const p = X.asOf(s, a, 7), q = X.asOf(s, b, 7); return p > 0 && q != null ? q / p - 1 : null };
// Mức giảm tài sản khiến vốn tự có về 0, và khiến bị gọi ký quỹ (tỷ lệ vốn / tài sản xuống dưới m)
function leverage(assets, debt, m = .3) { if (!(debt > 0) || !(assets > 0)) return { ratio: 0, call: null, wipe: null }; return { ratio: debt / assets, eq: assets - debt, times: assets > debt ? assets / (assets - debt) : null, call: Math.max(0, 1 - debt / (assets * (1 - m))), wipe: Math.max(0, 1 - debt / assets) } }
function dims({ topW, effN, lev, cashW, slow, corrCalm, corrBad, coinW }) {
  const L = (v, a, b) => v == null ? 'na' : v >= b ? 'high' : v >= a ? 'mid' : 'low', p = v => (v * 100).toFixed(0) + '%';
  return [
    { id: 'con', n: 'Tập trung', lv: L(topW, .25, .4), t: `Vị thế lớn nhất chiếm ${p(topW)}. Danh mục tương đương khoảng ${effN.toFixed(1)} vị thế bằng nhau.`, fix: 'Đưa vị thế lớn nhất về dưới 25% bằng tiền mới, đỡ phải bán ngay.' },
    { id: 'lev', n: 'Đòn bẩy', lv: L(lev.ratio, .001, .3), t: lev.ratio ? `Nợ bằng ${p(lev.ratio)} tài sản. ${lev.wipe > 0 ? `Tài sản giảm ${p(lev.call)} là chạm ngưỡng gọi ký quỹ, giảm ${p(lev.wipe)} là mất hết vốn tự có.` : 'Nợ đã bằng hoặc vượt tài sản.'}` : 'Không vay. Đây là lớp bảo vệ mạnh nhất: không ai buộc bạn bán ở đáy.', fix: 'Trả bớt nợ ký quỹ trước khi nghĩ tới mọi cách phòng vệ khác.' },
    { id: 'cash', n: 'Đệm tiền mặt', lv: cashW >= .15 ? 'low' : cashW >= .05 ? 'mid' : 'high', t: `Tiền mặt bằng ${p(cashW)} tổng tài sản.`, fix: 'Giữ riêng 6 đến 12 tháng chi tiêu, tách khỏi tiền đầu tư.' },
    { id: 'liq', n: 'Thoát hàng', lv: slow == null ? 'na' : L(slow.days, 3, 10), t: slow == null ? 'Không có cổ phiếu Việt Nam để ước tính.' : `${slow.id} cần khoảng ${slow.days < 1 ? 'dưới 1' : Math.ceil(slow.days)} phiên để bán hết nếu chỉ chiếm 20% khối lượng. Khi hoảng loạn, thanh khoản thường kém hơn nhiều.`, fix: 'Giảm quy mô ở mã thanh khoản thấp.' },
    { id: 'cor', n: 'Đa dạng hóa khi xấu', lv: L(corrBad, .7, .85), t: corrBad == null ? 'Cần ít nhất hai mã có đủ lịch sử.' : `Trong 10% tuần xấu nhất của VN-Index, trung bình ${p(corrBad)} giá trị đang nắm giữ cùng giảm (mọi tuần: ${p(corrCalm)}).`, fix: 'Thêm tài sản có nguồn rủi ro khác hẳn, không chỉ thêm mã.' },
    { id: 'coin', n: 'Tài sản biến động cực mạnh', lv: L(coinW, .1, .2), t: `Tiền mã hóa chiếm ${p(coinW)}.`, fix: 'Chỉ giữ phần mà mất trắng vẫn không đổi kế hoạch sống.' }];
}
async function analyze({ holdings = [], cash = 0, debt = 0, maint = .3, shocks = {} }) {
  const H = holdings.filter(h => h.value > 0 && typeof h.sym === 'string' && h.sym.length < 25).slice(0, 40).map(h => ({ ...h, g: HYPO[h.g] != null ? h.g : 'custom' }));
  if (!H.length) return { ok: false, err: 'Chưa có vị thế nào có số lượng. Hãy nhập số lượng ở tab Danh mục.' };
  cash = Math.max(0, +cash || 0); debt = Math.max(0, +debt || 0); maint = Math.min(.8, Math.max(.05, +maint || .3));
  const inv = H.reduce((s, h) => s + h.value, 0), A = inv + cash, lev = leverage(A, debt, maint);
  await F.pool(H, 4, async h => { try { h.hist = await hist(h) } catch (e) { h.hist = []; h.err = e.message }
    if (h.s === 'vd' && h.qty > 0) try { const r = await F.vnd(`stock_prices?q=code:${h.sym}&size=20&sort=date:desc`, { ttl: 36e5 }), v = X.mean(r.map(x => x.nmVolume)); if (v > 0) h.days = h.qty / (v * .2) } catch { } });
  const px = {}; for (const id of ['VNI', 'SPX', 'BTC']) px[id] = S.series(id);
  const eq = A - debt;
  const scen = EP.map(e => { let loss = 0; const rows = H.map(h => { let r = ret(h.hist, e.a, e.b), own = r != null; if (r == null) { const p = PROXY[h.g]; r = p ? ret(px[p], e.a, e.b) : 0; if (r == null) r = 0 } loss += h.value * r; return { id: h.id, r, own } }); return { id: e.id, n: e.n, loss, pct: loss / A, eqPct: eq > 0 ? loss / eq : null, proxy: rows.filter(r => !r.own).map(r => r.id), rows } });
  { const k = { ...HYPO }; for (const g in shocks) if (k[g] != null && Number.isFinite(+shocks[g])) k[g] = Math.max(-1, Math.min(1, +shocks[g])); const rows = H.map(h => ({ id: h.id, r: k[h.g], own: true })), loss = H.reduce((s, h) => s + h.value * k[h.g], 0); scen.push({ id: 'hypo', n: 'Cú sốc giả định, mọi thứ giảm cùng lúc', loss, pct: loss / A, eqPct: eq > 0 ? loss / eq : null, proxy: [], rows, shocks: k }) }
  scen.forEach(s => { s.call = lev.call != null && -s.pct >= lev.call; s.wipe = lev.wipe != null && -s.pct >= lev.wipe });
  // Lịch sử theo tuần với tỷ trọng hiện tại
  const full = H.filter(h => h.hist.length > 300), cov = full.reduce((s, h) => s + h.value, 0) / inv; let tail = null, cc = null, cb = null;
  if (full.length && cov >= .6) {
    const end = full.map(h => h.hist.at(-1)[0]).sort()[0], start = full.map(h => h.hist[0][0]).sort().at(-1), W = [];
    for (let d = end; X.addDays(d, -7) >= start && W.length < 520; d = X.addDays(d, -7)) { const r = full.map(h => { const p = X.asOf(h.hist, X.addDays(d, -7), 12), q = X.asOf(h.hist, d, 12); return p > 0 && q > 0 ? q / p - 1 : null }); if (!r.includes(null)) W.unshift({ d, r }) }
    const tot = full.reduce((s, h) => s + h.value, 0), w = full.map(h => h.value / tot * inv / A);
    if (W.length >= 60) { const P = W.map(x => x.r.reduce((s, r, i) => s + r * w[i], 0)), srt = [...P].sort((a, b) => a - b), k = Math.max(1, Math.floor(P.length * .05)); let v = 1, pk = 1, dd = 0; P.forEach(r => { v *= 1 + r; pk = Math.max(pk, v); dd = Math.min(dd, v / pk - 1) }); const wi = P.indexOf(srt[0]);
      tail = { weeks: P.length, from: W[0].d, worst: srt[0], worstAt: W[wi].d, es: X.mean(srt.slice(0, k)), dd, cov };
      // Tỷ lệ giá trị danh mục cùng giảm: so mọi tuần với 10% tuần xấu nhất của VN-Index. Không dùng tương quan có điều kiện vì cách chọn mẫu đó tự làm méo kết quả.
      const mk = W.map(x => ret(px.VNI, X.addDays(x.d, -7), x.d)), ok = mk.map((m, i) => [m, i]).filter(x => x[0] != null).sort((a, b) => a[0] - b[0]), fall = is => X.mean(is.map(i => W[i].r.reduce((s, r, k) => s + (r < 0 ? full[k].value : 0), 0) / tot));
      if (full.length >= 2 && ok.length >= 60) { cc = fall(ok.map(x => x[1])); cb = fall(ok.slice(0, Math.floor(ok.length * .1)).map(x => x[1])) } } }
  const ws = H.map(h => h.value / A), hhi = H.map(h => (h.value / inv) ** 2).reduce((a, b) => a + b, 0), slow = H.filter(h => h.days != null).sort((a, b) => b.days - a.days)[0];
  const D = dims({ topW: Math.max(...ws), effN: 1 / hhi, lev, cashW: cash / A, slow: slow ? { id: slow.id, days: slow.days } : null, corrCalm: cc, corrBad: cb, coinW: H.filter(h => h.g === 'coin').reduce((s, h) => s + h.value, 0) / A });
  return { ok: true, assets: A, invested: inv, cash, debt, maint, lev, scen, tail, dims: D, missing: H.filter(h => !h.hist.length).map(h => h.id), at: Date.now() };
}
module.exports = { analyze, leverage, dims, HYPO, EP };
