// Hệ quả bậc hai, bậc ba. Mỗi cạnh có cơ chế, điều kiện làm nó đứt, và kết quả kiểm tra trên dữ liệu 10 năm.
// Độ trễ được đặt trước theo cơ chế, không dò tìm. Tương quan không chứng minh nhân quả.
const S = require('./store'), X = require('./stats'), L = require('./explain');
const N = { // id: [nhãn khi tăng, nhãn khi giảm, chuỗi dữ liệu, cách tính thay đổi]
  OIL: ['Giá dầu tăng', 'Giá dầu giảm', 'OIL', 'log'], TRANS: ['Chi phí vận tải tăng', 'Chi phí vận tải giảm'], INFL: ['Kỳ vọng lạm phát tăng', 'Kỳ vọng lạm phát giảm', 'T5YIE', 'diff'],
  OILGAS: ['Cổ phiếu dầu khí VN tăng', 'Cổ phiếu dầu khí VN giảm', 'OILGAS', 'log'], AIR: ['Cổ phiếu hàng không VN tăng', 'Cổ phiếu hàng không VN giảm', 'AIR', 'log'], MARGIN: ['Biên lợi nhuận doanh nghiệp tăng', 'Biên lợi nhuận doanh nghiệp giảm'],
  US10Y: ['Lợi suất Mỹ 10 năm tăng', 'Lợi suất Mỹ 10 năm giảm', 'US10Y', 'diff'], US2Y: ['Fed cứng rắn hơn (lợi suất 2 năm tăng)', 'Fed mềm hơn (lợi suất 2 năm giảm)', 'US2Y', 'diff'], VNPE: ['Định giá P/E VN-Index tăng', 'Định giá P/E VN-Index giảm', 'VNPE', 'log'],
  HY: ['Chi phí vốn rủi ro tăng', 'Chi phí vốn rủi ro giảm', 'HY', 'diff'], PROPREL: ['Nhóm vay nợ lớn (BĐS) khỏe hơn thị trường', 'Nhóm vay nợ lớn (BĐS) yếu hơn thị trường', 'PROPREL', 'log'],
  DXY: ['USD toàn cầu mạnh lên', 'USD toàn cầu yếu đi', 'DXY', 'log'], USDVND: ['VND mất giá', 'VND lên giá', 'USDVND', 'log'], FOR: ['Khối ngoại nghiêng mua ròng', 'Khối ngoại nghiêng bán ròng', 'FORCUM', 'diff'], VNI: ['VN-Index tăng', 'VN-Index giảm', 'VNI', 'log'],
  VNRATE: ['Lãi suất trong nước tăng', 'Lãi suất trong nước giảm'], NETLIQ: ['Thanh khoản USD tăng', 'Thanh khoản USD giảm', 'NETLIQ', 'log'], SPX: ['S&P 500 tăng', 'S&P 500 giảm', 'SPX', 'log'], BTC: ['Bitcoin tăng', 'Bitcoin giảm', 'BTC', 'log'],
  CNY: ['Nhân dân tệ yếu đi', 'Nhân dân tệ mạnh lên', 'USDCNY', 'log'], COPPER: ['Giá đồng tăng', 'Giá đồng giảm', 'COPPER', 'log'], STEELVN: ['Cổ phiếu thép VN tăng', 'Cổ phiếu thép VN giảm', 'STEELVN', 'log'],
  EPU: ['Bất định chính trị, thương mại tăng', 'Bất định chính trị, thương mại giảm', 'EPU', 'log'], VIX: ['Thị trường sợ hãi hơn', 'Thị trường bớt sợ hãi', 'VIX', 'log'], GOLD: ['Giá vàng tăng', 'Giá vàng giảm', 'GOLD', 'log'],
  PROP: ['Cổ phiếu BĐS tăng', 'Cổ phiếu BĐS giảm', 'PROP', 'log'], BANK: ['Cổ phiếu ngân hàng tăng', 'Cổ phiếu ngân hàng giảm', 'BANK', 'log'],
};
// [từ, đến, dấu, độ trễ (số khối 4 tuần), cơ chế, đứt khi]
const E = [
  ['OIL', 'TRANS', 1, 0, 'Nhiên liệu là chi phí lớn của vận tải.', 'Giảm thuế xăng dầu, dùng quỹ bình ổn, doanh nghiệp đã khóa giá nhiên liệu.'],
  ['OIL', 'INFL', 1, 0, 'Năng lượng vào thẳng rổ giá và kỳ vọng giá.', 'Cú sốc ngắn vài ngày, hoặc dầu tăng cùng lúc cầu suy yếu.'],
  ['OIL', 'OILGAS', 1, 0, 'Doanh thu và giá thuê giàn đi theo giá dầu.', 'Giá bán bị điều tiết, lợi nhuận phụ thuộc hợp đồng dài hạn.'],
  ['OIL', 'AIR', -1, 0, 'Nhiên liệu bay chiếm phần lớn chi phí.', 'Cầu du lịch bùng nổ, tăng được giá vé, hoặc dầu và cầu đi lại cùng tăng theo kinh tế.'],
  ['TRANS', 'MARGIN', -1, 1, 'Doanh nghiệp khó chuyển hết chi phí sang giá bán.', 'Doanh nghiệp có quyền định giá mạnh.'],
  ['INFL', 'US10Y', 1, 0, 'Nhà đầu tư đòi lợi suất cao hơn để bù lạm phát.', 'Ngân hàng trung ương mua trái phiếu, hoặc lo suy thoái lấn át.'],
  ['US10Y', 'VNPE', -1, 0, 'Tỷ lệ chiết khấu cao hơn làm định giá thấp đi.', 'Lợi suất tăng vì tăng trưởng mạnh; dòng tiền nội áp đảo.'],
  ['US10Y', 'HY', 1, 0, 'Vay mới đắt hơn, nhà đầu tư đòi bù rủi ro nhiều hơn.', 'Kinh tế khỏe: lợi suất tăng nhưng chênh lệch tín dụng lại thu hẹp.'],
  ['HY', 'PROPREL', -1, 1, 'Vốn đắt đánh trước vào doanh nghiệp nợ nhiều.', 'Trong nước nới lỏng tín dụng hoặc pháp lý; hai thị trường vốn khá tách biệt.'],
  ['US2Y', 'DXY', 1, 0, 'Chênh lệch lãi suất kéo vốn về USD.', 'Nước khác cũng tăng lãi suất; lo ngại nợ công Mỹ.'],
  ['DXY', 'USDVND', 1, 0, 'USD mạnh gây áp lực lên tỷ giá.', 'NHNN bán ngoại tệ, thặng dư thương mại và kiều hối lớn.'],
  ['USDVND', 'FOR', -1, 0, 'Nhà đầu tư ngoại lỗ tỷ giá nên giảm tỷ trọng.', 'Định giá đủ rẻ, vốn thụ động vào theo nâng hạng.'],
  ['USDVND', 'VNRATE', 1, 1, 'Giữ tỷ giá thường phải hút bớt tiền đồng.', 'Dự trữ ngoại hối dày, dùng hoán đổi ngoại tệ.'],
  ['VNRATE', 'PROPREL', -1, 1, 'Lãi vay cao làm giảm cầu nhà và tăng gánh nợ.', 'Gói tín dụng riêng cho bất động sản.'],
  ['FOR', 'VNI', 1, 0, 'Bán ròng tập trung ở nhóm vốn hóa lớn.', 'Dòng tiền trong nước hấp thụ hết.'],
  ['NETLIQ', 'SPX', 1, 0, 'Tiền dư tìm đến tài sản rủi ro.', 'Lợi nhuận doanh nghiệp quyết định, thanh khoản chỉ là nền.'],
  ['NETLIQ', 'BTC', 1, 0, 'Bitcoin nhạy với thanh khoản và khẩu vị rủi ro.', 'Tin riêng của ngành: sàn sụp, thay đổi quy định.'],
  ['SPX', 'VNI', 1, 0, 'Khẩu vị rủi ro toàn cầu lan sang.', 'Chu kỳ tín dụng trong nước đi ngược.'],
  ['SPX', 'FOR', 1, 0, 'Khi rủi ro toàn cầu tăng, quỹ rút khỏi thị trường nhỏ trước.', 'Vốn chuyển từ Mỹ sang thị trường mới nổi.'],
  ['CNY', 'USDVND', 1, 0, 'VND chịu sức ép cạnh tranh xuất khẩu.', 'NHNN giữ tỷ giá trung tâm ổn định.'],
  ['CNY', 'COPPER', -1, 0, 'Nhân dân tệ yếu thường đi cùng cầu Trung Quốc yếu.', 'Nguồn cung đồng gián đoạn, nhu cầu điện hóa.'],
  ['COPPER', 'STEELVN', 1, 0, 'Chu kỳ kim loại công nghiệp chung.', 'Thuế chống bán phá giá, đầu tư công trong nước.'],
  ['EPU', 'VIX', 1, 0, 'Bất định làm nhà đầu tư mua bảo hiểm.', 'Thị trường đã quen với tin xấu.'],
  ['EPU', 'GOLD', 1, 0, 'Vàng là nơi trú ẩn.', 'Lợi suất thực tăng mạnh, bán vàng để lấy tiền mặt.'],
  ['EPU', 'OIL', 1, 0, 'Rủi ro nguồn cung đẩy giá dầu.', 'Căng thẳng thương mại làm giảm cầu dầu.'],
  ['VIX', 'SPX', -1, 0, 'Phòng vệ và giảm đòn bẩy cùng lúc.', 'Gần như luôn đi cùng nhau vì VIX tính từ quyền chọn S&P 500: đây là quan hệ cơ học.'],
  ['PROP', 'BANK', 1, 0, 'Bất động sản là tài sản bảo đảm chính của ngân hàng.', 'Ngân hàng ít cho vay bất động sản. Cả hai cũng cùng đi theo thị trường chung.'],
  ['BANK', 'VNI', 1, 0, 'Ngân hàng chiếm tỷ trọng lớn trong VN-Index.', 'Một phần là quan hệ cơ học vì ngân hàng nằm trong chỉ số.'],
  ['PROP', 'HOMEW', 1, 1, 'Giá nhà và việc làm xây dựng ảnh hưởng tài sản hộ gia đình.', 'Giá nhà thật ít giảm dù cổ phiếu bất động sản giảm.'],
];
N.HOMEW = ['Tiêu dùng, việc làm xây dựng khỏe lên', 'Tiêu dùng, việc làm xây dựng yếu đi'];
const SHOCKS = [
  { id: 'oil', n: 'Giá dầu', root: 'OIL', edges: 'OIL>TRANS OIL>INFL OIL>OILGAS OIL>AIR TRANS>MARGIN INFL>US10Y US10Y>VNPE US10Y>HY HY>PROPREL', rev: 'Dầu có thể tăng vì kinh tế mạnh (cầu) thay vì thiếu cung. Khi đó cổ phiếu và lợi suất cùng tăng, chuỗi định giá giảm không xảy ra.' },
  { id: 'fed', n: 'Fed và tỷ giá', root: 'US2Y', edges: 'US2Y>DXY DXY>USDVND USDVND>FOR USDVND>VNRATE FOR>VNI VNRATE>PROPREL', rev: 'Nếu thị trường đã phản ánh trước, USD có thể yếu đi ngay sau khi Fed tăng lãi suất. Thặng dư thương mại lớn cũng có thể giữ VND ổn định.' },
  { id: 'liq', n: 'Thanh khoản USD', root: 'NETLIQ', edges: 'NETLIQ>SPX NETLIQ>BTC SPX>VNI SPX>FOR', rev: 'Năm 2023, Fed vẫn thu hẹp bảng cân đối trong khi cổ phiếu Mỹ tăng mạnh. Thanh khoản không quyết định một mình.' },
  { id: 'china', n: 'Trung Quốc và nhân dân tệ', root: 'CNY', edges: 'CNY>USDVND CNY>COPPER COPPER>STEELVN USDVND>FOR FOR>VNI', rev: 'Trung Quốc có thể kích thích mạnh khi tiền yếu, làm kim loại tăng trở lại. Việt Nam cũng có thể được lợi từ chuyển dịch đơn hàng.' },
  { id: 'geo', n: 'Địa chính trị', root: 'EPU', edges: 'EPU>VIX EPU>GOLD EPU>OIL VIX>SPX OIL>INFL SPX>VNI SPX>FOR', rev: 'Phần lớn cú sốc địa chính trị phai trong vài tuần nếu không làm gián đoạn năng lượng hoặc thương mại thật sự.' },
  { id: 'prop', n: 'Bất động sản trong nước', root: 'PROP', edges: 'PROP>BANK PROP>HOMEW BANK>VNI', rev: 'Cổ phiếu bất động sản có thể giảm vì pha loãng riêng của từng doanh nghiệp, trong khi giá nhà và nợ xấu ngân hàng vẫn ổn.' },
];
let memo = null;
function results(force) {
  if (memo && !force && Date.now() - memo.at < 6 * 36e5) return memo;
  const c = {}, g = id => c[id] || (c[id] = S.series(id)), R = {};
  E.forEach(([a, b, sign, lag]) => { const x = N[a], y = N[b]; R[a + '>' + b] = x[2] && y[2] ? X.testEdge(g(x[2]), g(y[2]), { mx: x[3], my: y[3], lag, sign }) : { verdict: 'nodata', n: 0 } });
  memo = { at: Date.now(), R, nTest: Object.values(R).filter(r => r.n >= 24).length }; return memo;
}
// Cú sốc gốc có đang bật không: thay đổi 4 tuần gần nhất so với các khối 4 tuần trong lịch sử
function active(root) {
  const [, , id, mode] = N[root], s = S.series(id); if (s.length < 200) return null;
  const end = s.at(-1)[0], a = []; for (let e = end; X.addDays(e, -28) >= s[0][0] && a.length < 131; e = X.addDays(e, -28)) { const p = X.asOf(s, X.addDays(e, -28), 10), q = X.asOf(s, e, 10); if (p != null && q != null) a.push(mode === 'log' ? Math.log(q / p) : q - p) }
  if (a.length < 25) return null; const h = a.slice(1), z = (a[0] - X.mean(h)) / X.sd(h);
  return { chg: mode === 'log' ? Math.exp(a[0]) - 1 : a[0], mode, z, date: end, dir: a[0] >= 0 ? 1 : -1, on: Math.abs(z) >= 1.5 };
}
// Đi từ gốc tới đây có chắc không: chỉ "có cơ sở" khi MỌI mắt xích trên một đường đi đều được dữ liệu ủng hộ. Đứt một mắt xích thì phần sau chỉ còn là giả thuyết.
function sure(node, root, edges) {
  node[root].sure = 'root'; const rank = { root: 3, ok: 2, guess: 1, against: 0 };
  for (let i = 0; i < 6; i++) edges.forEach(e => { const p = node[e.a].sure; if (!p || e.conflict) return; const v = e.verdict === 'contra' || p === 'against' ? 'against' : e.verdict === 'support' && (p === 'root' || p === 'ok') ? 'ok' : 'guess'; if (!node[e.b].sure || rank[v] > rank[node[e.b].sure]) node[e.b].sure = v });
}
function chain(id, dir = 1) {
  const s = SHOCKS.find(x => x.id === id) || SHOCKS[0], es = s.edges.split(' ').map(k => E.find(e => e[0] + '>' + e[1] === k)), { R } = results();
  const node = { [s.root]: { id: s.root, order: 0, dir } };
  for (let i = 0; i < 6; i++) es.forEach(([a, b, sg]) => { if (node[a] && !node[b]) node[b] = { id: b, order: node[a].order + 1, dir: node[a].dir * sg } });
  Object.values(node).forEach(n => { n.label = N[n.id][n.dir > 0 ? 0 : 1]; n.data = !!N[n.id][2]; n.what = L.NODE[n.id] });
  const edges = es.map(([a, b, sign, lag, how, breaks]) => ({ a, b, sign, lag, how, plain: L.EDGE[a + '>' + b][node[a].dir > 0 ? 0 : 1], breaks, conflict: node[b].dir !== node[a].dir * sign, ...R[a + '>' + b] }));
  sure(node, s.root, edges); const [what, up, down] = L.SHOCK[s.id];
  return { id: s.id, n: s.n, rev: s.rev, what, you: dir > 0 ? up : down, dir, root: s.root, active: active(s.root), nodes: Object.values(node), edges };
}
const list = () => SHOCKS.map(s => ({ id: s.id, n: s.n, active: active(s.root) }));
module.exports = { chain, list, results, active, N, E, SHOCKS };
