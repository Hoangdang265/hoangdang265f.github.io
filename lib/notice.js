/* Trung tâm thông báo: chỉ báo biến động vừa HIẾM vừa có thể lan rộng.
   Số liệu: mức đổi 7 hoặc 28 ngày vượt sàn tối thiểu VÀ (nằm trong 1% mạnh nhất của lịch sử HOẶC gấp 1.5 lần sàn). Mức khẩn: 0.3% mạnh nhất hoặc gấp 2.5 lần sàn.
   Cần vế "gấp sàn" vì một khủng hoảng cũ (COVID 2020) chiếm hết phần đuôi, làm cú giảm 2022 trông như không hiếm.
   Tin tức: nhiều báo cùng đưa trong 48 giờ; chỉ lên mức khẩn khi số liệu cùng biến động. Mỗi loại chỉ có một thông báo đang mở, cập nhật chứ không nhân đôi. */
const S = require('./store'), X = require('./stats'), M = require('./macro'), P = require('./playbook');
// chuỗi, tên, cách tính, sàn 7 ngày, sàn 28 ngày, chủ đề khi tăng, khi giảm
const RULES = [
  ['OIL', 'Dầu Brent', 'log', .10, .18, 'oil_up', 'oil_down'], ['US2Y', 'Lợi suất Mỹ 2 năm', 'diff', .25, .45, 'rate_up', 'rate_down'], ['US10Y', 'Lợi suất Mỹ 10 năm', 'diff', .25, .45, 'rate_up', 'rate_down'],
  ['USDVND', 'USD/VND', 'log', .008, .015, 'vnd_up', ''], ['DXY', 'Chỉ số USD', 'log', .02, .035, 'usd_up', ''], ['VNI', 'VN-Index', 'log', .06, .10, 'vni_up', 'vni_down'], ['SPX', 'S&P 500', 'log', .05, .09, '', 'world_down'],
  ['HY', 'Chênh lệch trái phiếu rủi ro cao Mỹ', 'diff', .5, .9, 'credit_up', ''], ['NETLIQ', 'Thanh khoản ròng USD', 'log', 9, .05, '', 'liq_down'], ['GOLD', 'Vàng', 'log', .045, .08, 'gold_up', ''], ['USDJPY', 'USD/JPY', 'log', .03, .05, '', 'yen_up'], ['USDCNY', 'USD/CNY', 'log', .012, .02, 'cny_up', ''], ['BTC', 'Bitcoin', 'log', .18, .28, '', 'coin_down'],
];
const RARE = .99, RARER = .997, BIG = 1.5, HUGE = 2.5, MAX_AGE = 9;
const W = { war: /\b(war|missiles?|airstrikes?|invasion|blockade|troops)\b|chiến sự|tên lửa|không kích|phong tỏa eo|eo biển hormuz|biển đỏ/i, trade: /\b(tariffs?|sanctions?|trade war|export (ban|controls?))\b|thuế quan|thuế đối ứng|trừng phạt|cấm vận|chống bán phá giá/i,
  debt: /\b(defaults?|bank run|bankruptcy|bailout)\b|vỡ nợ|chậm (trả|thanh toán)[^.]{0,30}(trái phiếu|nợ|lãi|gốc)|kiểm soát đặc biệt|rút tiền hàng loạt|mất khả năng thanh toán/i, disaster: /\b(earthquake|hurricane|typhoon|pandemic|outbreak|tsunami)\b|siêu bão|bão số|lũ lụt|lũ quét|động đất|dịch bệnh|sạt lở/i,
  living: /giá điện|lương tối thiểu|thuế thu nhập cá nhân|bảo hiểm xã hội|thuế (vat|giá trị gia tăng)|giảm trừ gia cảnh|lương cơ sở/i };
const CONFIRM = { war: ['oil_up', 'gold_up', 'world_down'], trade: ['vni_down', 'world_down', 'vnd_up', 'cny_up'], debt: ['vni_down', 'credit_up'], disaster: [], living: [] };
const fmt = (v, mode) => mode === 'log' ? Math.abs(v * 100).toFixed(1) + '%' : Math.abs(v).toFixed(2) + ' điểm %';
// Mức đổi mới nhất và thứ hạng của nó so với chính lịch sử của chuỗi (chỉ dùng số trước đó)
function move(s, days, mode) {
  const D = s.map(r => X.day(r[0])), max = days > 7 ? 10 : 6, at = i => { let lo = 0, hi = i, k = -1; const t = D[i] - days; while (lo <= hi) { const m = (lo + hi) >> 1; if (D[m] <= t) { k = m; lo = m + 1 } else hi = m - 1 } return k < 0 || t - D[k] > max ? null : s[k][1] };
  const f = i => { const p = at(i); return p == null || (mode === 'log' && !(p > 0)) ? null : mode === 'log' ? s[i][1] / p - 1 : s[i][1] - p };
  const v = f(s.length - 1); if (v == null) return null; const h = []; for (let i = 1; i < s.length - 1; i++) { const x = f(i); if (x != null) h.push(x) }
  return h.length < 250 && !(days > 7 && h.length >= 150) ? null : { v, pr: X.pctRank(h, v), n: h.length, years: (X.day(s.at(-1)[0]) - X.day(s[0][0])) / 365.25 };
}
// Yahoo thỉnh thoảng có một ngày USD/VND nhảy sai rồi trở lại: lấy trung vị 3 ngày gần nhất, đổi lại báo chậm một phiên
const calm = s => s.map((r, i) => i < 2 ? r : [r[0], X.median([s[i - 2][1], s[i - 1][1], r[1]])]);
// get(id) trả về [[ngày, giá trị]]; today để biết số có còn mới không. Trả về {topic: {level, facts, src}} và danh sách chủ đề không đủ số liệu để kết luận.
function market(get, today) {
  const hit = {}, blind = new Set();
  for (const [id, n, mode, f7, f28, up, dn] of RULES) {
    const raw = get(id), s = id === 'USDVND' ? calm(raw) : raw, age = id === 'NETLIQ' ? 16 : MAX_AGE; if (s.length < 160 || X.day(today) - X.day(s.at(-1)[0]) > age) { [up, dn].forEach(t => t && blind.add(t)); continue }
    for (const [days, floor, lab] of [[7, f7, '1 tuần'], [28, f28, '4 tuần']]) {
      const m = move(s, days, mode); if (!m || Math.abs(m.v) < floor) continue; const topic = m.v > 0 ? up : dn, r = m.v > 0 ? m.pr : 1 - m.pr; k = Math.abs(m.v) / floor; if (!topic || (r < RARE && k < BIG)) continue;
      const h = hit[topic] ||= { level: 2, facts: [], src: [] }; if (r >= RARER || k >= HUGE) h.level = 3;
      h.facts.push(`${n} ${m.v > 0 ? 'tăng' : 'giảm'} ${fmt(m.v, mode)} trong ${lab}, mạnh hơn ${r >= .9995 ? 'mọi lần' : (Math.floor(r * 1000) / 10).toFixed(1) + '% các lần'} cùng khoảng thời gian trong ${Math.max(1, Math.round(m.years))} năm qua (số ngày ${s.at(-1)[0].split('-').reverse().join('/')}).`);
    }
  }
  const e = get('EFFR'), j = e.findLastIndex((r, i) => i > 0 && Math.abs(r[1] - e[i - 1][1]) >= .4); // Fed đổi từ 0.5 điểm % một lần: hiếm và lan rộng
  if (j > 0 && X.day(today) - X.day(e[j][0]) <= 21) { const c = e[j][1] - e[j - 1][1], t = c > 0 ? 'rate_up' : 'rate_down', h = hit[t] ||= { facts: [], src: [] }; h.level = 3; h.facts.unshift(`Fed ${c > 0 ? 'tăng' : 'giảm'} lãi suất khoảng ${fmt(c, 'diff')} trong một lần, từ ${e[j][0].split('-').reverse().join('/')}.`) }
  const o = get('VN_ON'); if (o.length > 1 && X.day(today) - X.day(o.at(-1)[0]) <= MAX_AGE) { const p = X.asOf(o, X.addDays(o.at(-1)[0], -1), 14), c = p == null ? 0 : o.at(-1)[1] - p; if (c >= 1.5) hit.vnrate_up = { level: c >= 3 ? 3 : 2, facts: [`Lãi suất liên ngân hàng qua đêm tăng ${fmt(c, 'diff')} (số bạn nhập).`], src: [] } } else blind.add('vnrate_up');
  return { hit, blind };
}
// base: trung vị số tin mỗi ngày của từng chủ đề trong các ngày trước (null nếu chưa đủ 5 ngày)
function press(list, now, base = {}) {
  const hit = {};
  for (const [k, re] of Object.entries(W)) { const l = (list || []).filter(h => h.d && now - h.d < 48 * 36e5 && h.d <= now + 36e5 && re.test(h.t)), src = new Set(l.map(h => h.src.split(' ')[0]));
    if (l.length < 5 || src.size < 3 || (base[k] != null && l.length < 2 * base[k])) continue;
    hit[k] = { level: 2, news: 1, facts: [`${l.length} tin từ ${src.size} nguồn trong 48 giờ qua. Đây là tiêu đề báo, app chưa đối chiếu nguồn gốc.`], src: l.sort((a, b) => b.d - a.d).slice(0, 5).map(h => ({ t: h.t.slice(0, 180), s: h.src, u: h.l || '' })) } }
  return hit;
}
function baseline(list, now) { // nhớ số tin mỗi ngày để biết hôm nay có nhiều bất thường không
  const day = new Date(now).toISOString().slice(0, 10), kv = S.kvGet('noticeNews', {}), c = {}; for (const [k, re] of Object.entries(W)) c[k] = (list || []).filter(h => h.d && now - h.d < 48 * 36e5 && re.test(h.t)).length;
  const old = Object.entries(kv).filter(([d]) => d < day).sort().slice(-30), base = {}; if (old.length >= 5) for (const k in W) base[k] = X.median(old.map(([, v]) => v[k] || 0));
  if (list && list.length) { kv[day] = Object.fromEntries(Object.keys(W).map(k => [k, Math.max(c[k], (kv[day] || {})[k] || 0)])); S.kvSet('noticeNews', Object.fromEntries(Object.entries(kv).sort().slice(-31))) }
  return base;
}
const EASE = 3 * 864e5, REOPEN = 14 * 864e5;
// Ghép kết quả lần này vào các thông báo đã có
function merge(hit, blind, now) {
  const last = {}; S.listNotices().forEach(n => { if (!last[n.topic]) last[n.topic] = n }); let fresh = 0;
  for (const [topic, h] of Object.entries(hit)) { const o = last[topic];
    if (o && (o.status === 'open' || now - o.last_at < REOPEN)) { const up = h.level > o.level; if (up) fresh++; S.saveNotice({ ...o, last_at: now, level: Math.max(o.level, h.level), facts: h.facts, src: h.src, status: 'open', read: up ? 0 : o.read, sent: up ? 0 : o.sent }) }
    else { fresh++; S.saveNotice({ key: topic + '@' + now, topic, at: now, last_at: now, level: h.level, facts: h.facts, src: h.src, status: 'open', read: 0, sent: 0, done: [] }) } }
  for (const o of Object.values(last)) if (o.status === 'open' && !hit[o.topic] && !blind.has(o.topic) && now - o.last_at > EASE) S.saveNotice({ ...o, status: 'eased' });
  return fresh;
}
function scan(list, now = Date.now()) {
  const { hit, blind } = market(id => S.series(id), X.addDays('1970-01-01', Math.floor(now / 864e5))), nw = press(list, now, baseline(list, now)); if (!list || !list.length) Object.keys(W).forEach(k => blind.add(k));
  for (const k in nw) { const c = CONFIRM[k].filter(t => hit[t]); if (c.length) { nw[k].level = 3; nw[k].facts.push(`Số liệu cũng đang biến động: ${c.map(t => P.T[t].n.toLowerCase()).join(', ')}.`) } }
  return merge({ ...hit, ...nw }, blind, now);
}
// Số hiện tại của các dấu hiệu theo dõi: đổi 7 ngày, đang xấu đi hay dịu đi
function watchNow(w) { const s = S.series(w.id); if (!s.length) return { ...w, state: 'na' }; const x = M.I.find(i => i.id === w.id) || { k: 1, u: '', mode: 'log' }, [d, v] = s.at(-1), p = X.asOf(s, X.addDays(d, -7), 6), mode = x.mode || 'diff', c = p == null ? null : mode === 'log' && p > 0 ? v / p - 1 : v - p;
  return { ...w, v: v * x.k, u: x.u, d, c: c == null ? null : mode === 'log' ? c : c * x.k, mode, state: c == null ? 'na' : Math.abs(c) < (mode === 'log' ? .002 : .02 / x.k) ? 'flat' : (c > 0) === (w.bad === 'up') ? 'worse' : 'better' } }
function list() { const B = Object.fromEntries(P.book().map(b => [b.topic, b])); const l = S.listNotices().filter(n => B[n.topic]).map(n => { const b = B[n.topic]; return { ...b, ...n, watch: b.watch.map(watchNow) } });
  return { list: l, unread: l.filter(n => !n.read && n.status === 'open').length, book: Object.values(B) } }
function setRead(key) { S.listNotices().forEach(n => { if (!n.read && (key === '*' || n.key === key)) S.saveNotice({ ...n, read: 1 }) }) }
function setDone(key, id, on) { const n = S.listNotices().find(x => x.key === key); if (!n || !P.STEP[id]) return false; S.saveNotice({ ...n, done: on ? [...new Set([...n.done, id])] : n.done.filter(x => x !== id) }); return true }
const unsent = () => S.listNotices().find(n => n.status === 'open' && n.level >= 3 && !n.sent) || null;
const markSent = key => { const n = S.listNotices().find(x => x.key === key); if (n) S.saveNotice({ ...n, sent: 1 }) };
const text = n => { const t = P.T[n.topic]; return `🚨 ${t.n}\n${n.facts[0]}\nẢnh hưởng: ${t.a.xh} ${t.a.tc}\nViệc nên làm hôm nay:\n${t.now.slice(0, 3).map((id, i) => `${i + 1}. ${P.STEP[id][0]}`).join('\n')}\nMở app, mục Trung tâm thông báo, để xem đầy đủ.` };
module.exports = { scan, market, press, merge, move, list, setRead, setDone, unsent, markSent, text, RULES, W, calm };
