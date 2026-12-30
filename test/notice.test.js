const os = require('os'), path = require('path'), fs = require('fs');
process.env.FS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-nt-'));
const test = require('node:test'), eq = require('node:assert/strict'), N = require('../lib/notice'), P = require('../lib/playbook'), L = require('../lib/explain'), C = require('../lib/causal'), M = require('../lib/macro'), S = require('../lib/store'), X = require('../lib/stats');
test.after(() => { S.close(); fs.rmSync(process.env.FS_HOME, { recursive: true, force: true }) });
let seed = 9; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 - .5 }, END = '2026-06-30', D = 864e5, now = Date.parse(END);
const calm = (n = 900, amp = .01) => { let v = 100; return Array.from({ length: n }, (_, i) => [X.addDays(END, i - n + 1), v *= 1 + rnd() * amp]) }, get = o => id => o[id] || [];
const jump = (s, days, k) => s.map((r, i) => i >= s.length - days ? [r[0], r[1] * k] : r);
test('mọi mắt xích, nút, cú sốc, chỉ số đều có lời giải thích hai chiều', () => {
  for (const e of C.E) { const t = L.EDGE[e[0] + '>' + e[1]]; eq.ok(t && t.length === 2 && t[0] !== t[1], e[0] + '>' + e[1]) } for (const k in C.N) eq.ok(L.NODE[k], k); for (const s of C.SHOCKS) eq.equal(L.SHOCK[s.id].length, 3); for (const i of M.I) eq.equal((L.IND[i.id] || []).length, 3, i.id);
  for (const s of C.SHOCKS) for (const d of [1, -1]) eq.ok(C.chain(s.id, d).edges.every(e => !e.conflict && e.plain));
});
test('sổ tay: đủ bốn mặt ảnh hưởng, bước xử lý hợp lệ, không khuyên mua bán', () => {
  const ids = new Set([...M.I.map(i => i.id), ...Object.keys(M.BASKET), 'SPX', 'BTC', 'US2Y']), bad = /(nên|hãy|có thể) (mua|bán|giữ|chốt|gom)|chốt lời|bắt đáy|tích lũy|cắt lỗ/i;
  for (const b of P.book()) { eq.equal(b.areas.length, 4); eq.equal(b.why.length, 3); eq.ok(b.now.length >= 2 && b.week.length >= 2); for (const w of b.watch) eq.ok(ids.has(w.id), w.id); if (b.chain) eq.ok(C.SHOCKS.some(s => s.id === b.chain[0])); for (const s of [...b.now, ...b.week, ...b.areas]) eq.ok(!bad.test(s.t), s.t) }
  for (const r of N.RULES) for (const t of [r[5], r[6]]) eq.ok(!t || P.T[t], t); for (const k in N.W) eq.ok(P.T[k], k);
});
test('ngày thường thì im lặng; cú sốc thì báo đúng chiều và đúng mức', () => {
  const o = calm(); eq.deepEqual(N.market(get({ OIL: o }), END).hit, {}); const u = N.market(get({ OIL: jump(o, 3, 1.13) }), END).hit; eq.deepEqual(Object.keys(u), ['oil_up']); eq.match(u.oil_up.facts[0], /tăng 1\d\.\d% trong 1 tuần/);
  eq.deepEqual(Object.keys(N.market(get({ OIL: jump(o, 3, .7) }), END).hit), ['oil_down']); eq.equal(N.market(get({ OIL: jump(o, 3, .7) }), END).hit.oil_down.level, 3);
});
test('khủng hoảng cũ không che mất cú sốc mới', () => { let s = calm(1200); s = s.map((r, i) => i > 300 && i < 360 ? [r[0], r[1] * (.5 + rnd() * .5)] : r); eq.ok(N.market(get({ VNI: jump(s, 3, .89) }), END).hit.vni_down) });
test('số cũ thì không kết luận; một ngày tỷ giá nhảy sai thì bỏ qua', () => {
  const o = jump(calm(), 3, 1.3), r = N.market(get({ OIL: o }), X.addDays(END, 20)); eq.deepEqual(r.hit, {}); eq.ok(r.blind.has('oil_up'));
  const v = calm(900, .0005), bad = v.map((x, i) => i === v.length - 1 ? [x[0], x[1] * 1.02] : x); eq.deepEqual(N.market(get({ USDVND: bad }), END).hit, {}); eq.ok(N.market(get({ USDVND: jump(v, 4, 1.02) }), END).hit.vnd_up);
});
test('Fed đổi 0.25 điểm thì không báo, 0.5 điểm thì báo khẩn', () => { const f = c => calm(200).map((r, i) => [r[0], i > 192 ? 4 + c : 4]); eq.deepEqual(N.market(get({ EFFR: f(.25) }), END).hit, {}); eq.equal(N.market(get({ EFFR: f(.5) }), END).hit.rate_up.level, 3) });
test('tin tức cần nhiều nguồn, còn mới và nhiều hơn ngày thường', () => {
  const mk = (n, src, age = 1) => Array.from({ length: n }, (_, i) => ({ t: 'Mỹ áp thuế quan mới lần ' + i, src: src[i % src.length], d: now - age * 36e5 })), a = ['BBC', 'CNBC', 'CafeF'];
  eq.ok(N.press(mk(6, a), now).trade); eq.ok(!N.press(mk(9, ['CafeF', 'CafeF Vĩ mô']), now).trade); eq.ok(!N.press(mk(6, a, 60), now).trade); eq.ok(!N.press(mk(6, a), now, { trade: 5 }).trade); eq.ok(!N.press(mk(6, a).map(h => ({ ...h, t: 'Giải thưởng award cho software' })), now).war);
});
test('vòng đời: không nhân đôi, leo thang thì báo lại, hết 3 ngày thì dịu, thiếu số thì giữ nguyên', () => {
  const h = l => ({ oil_up: { level: l, facts: ['x'], src: [] } }), one = () => S.listNotices(); eq.equal(N.merge(h(2), new Set(), now), 1); eq.equal(N.merge(h(2), new Set(), now + D), 0); eq.equal(one().length, 1);
  N.setRead('*'); eq.equal(N.list().unread, 0); eq.ok(N.setDone(one()[0].key, 'cost', true)); eq.ok(!N.setDone(one()[0].key, 'linh tinh', true)); eq.equal(N.merge(h(3), new Set(), now + 2 * D), 1); eq.equal(N.list().unread, 1); eq.deepEqual(one()[0].done, ['cost']);
  const u = N.unsent(); eq.ok(N.text(u).length < 1900); N.markSent(u.key); eq.equal(N.unsent(), null);
  N.merge({}, new Set(['oil_up']), now + 9 * D); eq.equal(one()[0].status, 'open'); N.merge({}, new Set(), now + 9 * D); eq.equal(one()[0].status, 'eased'); N.merge(h(2), new Set(), now + 40 * D); eq.equal(one().length, 2);
});
