// Bộ cảnh báo GIL. Mỗi cảnh báo có khóa riêng nên chỉ ghi một lần. sev: 1 theo dõi, 2 chú ý, 3 nghiêm trọng.
const S = require('./store'), F = require('./fetcher'), X = require('./stats'), M = require('./macro');
const KINDS = { liq: 'Thanh khoản', policy: 'Chính sách', insider: 'Giao dịch nội bộ', rate: 'Lãi suất', bond: 'Trái phiếu DN', cycle: 'Chu kỳ', port: 'Danh mục', geo: 'Địa chính trị' };
const BOND = /(chậm|không|chưa|mất khả năng|trì hoãn)[^.]{0,25}(thanh toán|trả)[^.]{0,40}(trái phiếu|gốc|lãi|nợ)|gia hạn[^.]{0,30}trái phiếu|vỡ nợ|vi phạm[^.]{0,30}trái phiếu/i;
const POLICY = /nghị định|thông tư|nghị quyết[^.]{0,20}(chính phủ|quốc hội|nq-cp)|đầu tư công|dự thảo luật|luật (đất đai|nhà ở|chứng khoán|các tổ chức tín dụng|thuế)|room tín dụng|lãi suất điều hành|tái cấp vốn|dự trữ bắt buộc/i;
const MONEY = /lãi suất điều hành|tái cấp vốn|dự trữ bắt buộc|room tín dụng|\b(fed|fomc|ecb|boj|pboc)\b[^.]{0,40}(raise|cut|hike|hold|tăng|giảm|giữ)/i;
const NOISE = /phạt nguội|giao thông|nồng độ cồn|chủ xe|lái xe|bằng lái|học phí|tuyển sinh/i;
const GEO = /\b(war|missile|airstrike|sanctions?|tariffs?|invasion|ceasefire|blockade)\b|chiến sự|tên lửa|trừng phạt|cấm vận|thuế quan|xung đột|phong tỏa/i;
const cut = (s, n = 180) => String(s || '').slice(0, n);

// Các quy tắc trên chuỗi số. get(id) trả về [[ngày, giá trị]]. Hàm thuần để kiểm thử được.
function seriesRules(get) {
  const A = [], z = (s, n) => { const h = s.slice(-n - 1, -1).map(r => r[1]); return h.length < 40 ? null : (s.at(-1)[1] - X.mean(h)) / (X.sd(h) || 1) };
  const ch = (s, n) => s.length ? { d: s.at(-1)[0], v: s.at(-1)[1], p: X.asOf(s, X.addDays(s.at(-1)[0], -n), 10) } : null, wk = d => d.slice(0, 7) + 'w' + Math.ceil(+d.slice(8) / 7);
  const t = get('VNTURND'); if (t.length > 61) { const k = z(t, 60), [d, v] = t.at(-1); if (Math.abs(k) >= 2) A.push({ key: 'turn' + d, kind: 'liq', sev: Math.abs(k) >= 3 ? 3 : 2, title: `Giá trị khớp lệnh HOSE ${k > 0 ? 'tăng' : 'giảm'} bất thường: ${Math.round(v / 1e9).toLocaleString('en-US')} tỷ đồng`, detail: `Lệch ${k.toFixed(1)} độ lệch chuẩn so với 60 phiên trước.`, src: 'VNDIRECT, ' + d }) }
  const n = ch(get('NETLIQ'), 28); if (n && n.p) { const c = n.v / n.p - 1; if (c <= -.03) A.push({ key: 'netliq' + wk(n.d), kind: 'liq', sev: c <= -.05 ? 3 : 2, title: `Thanh khoản ròng USD giảm ${(-c * 100).toFixed(1)}% trong 4 tuần`, detail: 'Bảng cân đối Fed trừ TGA và reverse repo.', src: 'FRED, ' + n.d }) }
  const f = get('EFFR'), jump = f.findLastIndex((r, i) => i > 0 && Math.abs(r[1] - f[i - 1][1]) >= .15); // tìm ngày đổi gần nhất, để máy tắt vài tuần vẫn không bỏ sót
  if (jump > 0 && f.at(-1)[0] <= X.addDays(f[jump][0], 30)) { const c = f[jump][1] - f[jump - 1][1]; A.push({ key: 'fed' + f[jump][0], at: Date.parse(f[jump][0]), kind: 'policy', sev: 3, title: `Lãi suất Fed ${c > 0 ? 'tăng' : 'giảm'} khoảng ${Math.abs(c).toFixed(2)} điểm %, hiện ${f.at(-1)[1].toFixed(2)}%`, detail: 'Có hiệu lực từ ' + f[jump][0] + '.', src: 'FRED DFF, ' + f.at(-1)[0] }) }
  for (const [id, nm, lim] of [['US10Y', 'Lợi suất Mỹ 10 năm', .3], ['US2Y', 'Lợi suất Mỹ 2 năm', .3]]) { const c = ch(get(id), 28); if (c && c.p != null && Math.abs(c.v - c.p) >= lim) A.push({ key: id + wk(c.d), kind: 'rate', sev: Math.abs(c.v - c.p) >= .5 ? 3 : 2, title: `${nm} ${c.v > c.p ? 'tăng' : 'giảm'} ${Math.abs(c.v - c.p).toFixed(2)} điểm % trong 4 tuần, hiện ${c.v.toFixed(2)}%`, src: 'FRED, ' + c.d }) }
  const o = ch(get('VN_ON'), 10); if (o && o.p != null && o.d !== undefined && Math.abs(o.v - o.p) >= 1) A.push({ key: 'on' + o.d, kind: 'rate', sev: 3, title: `Lãi suất liên ngân hàng qua đêm ${o.v > o.p ? 'tăng' : 'giảm'} ${Math.abs(o.v - o.p).toFixed(2)} điểm %`, src: 'Số bạn nhập, ' + o.d });
  const u = ch(get('USDVND'), 28); if (u && u.p) { const c = u.v / u.p - 1; if (c >= .012) A.push({ key: 'vnd' + wk(u.d), kind: 'liq', sev: c >= .02 ? 3 : 2, title: `USD/VND tăng ${(c * 100).toFixed(1)}% trong 4 tuần`, detail: 'Tỷ giá căng thường đi trước việc hút tiền đồng.', src: 'Yahoo Finance, ' + u.d }) }
  const c = get('CURVE'); if (c.length > 260) { const [d, v] = c.at(-1), was = c.slice(-260, -60).filter(r => r[1] < 0).length > 100; if (v > 0 && was && c.slice(-60).some(r => r[1] <= 0)) A.push({ key: 'curve' + d.slice(0, 7), kind: 'cycle', sev: 2, title: 'Đường cong lợi suất Mỹ vừa hết đảo ngược', detail: 'Từng xuất hiện trước nhiều đợt suy thoái Mỹ, nhưng thời điểm rất khó đoán và cũng có lần báo sai.', src: 'FRED T10Y2Y, ' + d }) }
  const h = ch(get('HY'), 28); if (h && h.p != null && h.v - h.p >= .75) A.push({ key: 'hy' + wk(h.d), kind: 'cycle', sev: h.v - h.p >= 1.5 ? 3 : 2, title: `Chênh lệch trái phiếu rủi ro cao Mỹ giãn ${(h.v - h.p).toFixed(2)} điểm % trong 4 tuần`, src: 'FRED, ' + h.d });
  const nf = get('NFCI'); if (nf.length > 2 && nf.at(-1)[1] > 0 && nf.at(-2)[1] <= 0) A.push({ key: 'nfci' + nf.at(-1)[0], kind: 'cycle', sev: 2, title: 'Điều kiện tài chính Mỹ chuyển sang chặt hơn trung bình', src: 'FRED NFCI, ' + nf.at(-1)[0] });
  return A;
}
const msDate = s => { const m = /Date\((\d+)\)/.exec(s || ''); return m ? +m[1] : null };
async function insider(sym, size = 60) {
  const j = await F.get(`https://cafef.vn/du-lieu/Ajax/PageNew/DataHistory/GDCoDong.ashx?Symbol=${sym}&StartDate=&EndDate=&PageIndex=1&PageSize=${size}`, { ttl: 36e5 });
  return ((j.Data && j.Data.Data) || []).map(x => ({ who: x.TransactionMan, role: x.TransactionManPosition, rel: x.RelatedMan ? `${x.RelatedManPosition} ${x.RelatedMan}`.trim() : '', before: x.VolumeBeforeTransaction, after: x.VolumeAfterTransaction, planBuy: x.PlanBuyVolume, planSell: x.PlanSellVolume, buy: x.RealBuyVolume, sell: x.RealSellVolume, done: msDate(x.RealEndDate), start: msDate(x.PlanBeginDate), end: msDate(x.PlanEndDate), pub: msDate(x.PublishedDate) }));
}
const watch = () => S.kvGet('watch', []).filter(s => /^[A-Z0-9]{3}$/.test(s));
async function scanSymbols() {
  const w = watch(), recent = Date.now() - 21 * 864e5;
  await F.pool(w, 3, async s => { try {
    for (const t of await insider(s, 20)) { if (!t.pub || t.pub < recent) continue; const done = t.done && (t.buy || t.sell), b = done ? t.buy : t.planBuy, q = done ? t.sell : t.planSell, vol = Math.max(b || 0, q || 0); if (!vol) continue;
      S.addAlert({ key: `ins${s}${t.who}${t.start}${done ? 1 : 0}`, at: t.pub, kind: 'insider', sev: vol >= 1e6 ? 2 : 1, title: `${s}: ${t.who} ${done ? 'đã' : 'đăng ký'} ${b >= q ? 'mua' : 'bán'} ${vol.toLocaleString('en-US')} cổ phiếu`, detail: [t.role, t.rel && 'liên quan ' + t.rel].filter(Boolean).join(', '), src: 'CafeF', url: `https://cafef.vn/du-lieu/hose/${s.toLowerCase()}.chn` }) }
  } catch (e) { S.logErr('insider', e.message) } });
  await F.pool([...new Set([...w, ...M.BASKET.PROP])], 3, async s => { try {
    for (const n of await F.vnd(`news?q=tagCodes:${s}~newsGroup:disclosure&size=40&sort=newsDate:desc`, { ttl: 36e5 })) if (Date.parse(n.newsDate) > recent && BOND.test(n.newsTitle)) S.addAlert({ key: 'bond' + n.newsId, at: Date.parse(n.newsDate), kind: 'bond', sev: 3, title: cut(n.newsTitle), src: 'Công bố thông tin ' + (n.newsSource || ''), url: n.newsUrl });
  } catch (e) { S.logErr('bond', e.message) } });
}
function scanNews(news) { // tiêu đề báo: chỉ là tin, chưa phải kết luận
  const recent = Date.now() - 4 * 864e5, day = {};
  for (const h of news || []) { if ((h.d && h.d < recent) || NOISE.test(h.t)) continue; const kind = BOND.test(h.t) ? 'bond' : POLICY.test(h.t) || MONEY.test(h.t) ? 'policy' : GEO.test(h.t) ? 'geo' : null; if (!kind) continue;
    day[kind] = (day[kind] || 0) + 1; if (day[kind] > 6) continue;
    S.addAlert({ key: 'news' + cut(h.t, 90), at: h.d || Date.now(), kind, sev: MONEY.test(h.t) ? 2 : 1, title: cut(h.t), detail: 'Tiêu đề báo, chưa đối chiếu văn bản gốc.', src: h.src, url: h.l || '' }) }
}
let symAt = 0;
const KIND_OF = { liq: 'liq', vn: 'rate', fx: 'liq', com: 'cycle', eq: 'liq', re: 'cycle', pol: 'policy', geo: 'geo', sys: 'cycle' };
// Chỉ số vừa vào vùng căng: báo một lần mỗi tháng cho từng chỉ số
const stressRules = items => items.filter(i => i.state === 'stress').map(i => ({ key: 'stress' + i.id + i.date.slice(0, 7), kind: /^US\d+Y|EFFR|CURVE/.test(i.id) ? 'rate' : KIND_OF[i.g] || 'cycle', sev: 2, title: `${i.n} đang ở vùng căng: ${(i.value * i.k).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${i.u}`, detail: i.by === 'chg' ? 'Mức thay đổi 4 tuần thuộc 5% cực đoan nhất của lịch sử theo dõi.' : 'Thuộc 5% cực đoan nhất của lịch sử theo dõi.', src: `${i.src || 'GIL'}, ${i.date}` }));
async function scan(news) { stressRules(require('./macro').snapshot().items).forEach(a => S.addAlert(a)); seriesRules(id => S.series(id, F.iso(Date.now() - 500 * 864e5))).forEach(a => S.addAlert(a)); scanNews(news); if (Date.now() - symAt > 3 * 36e5) { symAt = Date.now(); await scanSymbols() } }
module.exports = { scan, seriesRules, insider, KINDS, BOND, POLICY, MONEY, GEO, resetSymbols: () => { symAt = 0 } };
