const os = require('os'), path = require('path'), fs = require('fs');
process.env.FS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-core-'));
const test = require('node:test'), eq = require('node:assert/strict');
const X = require('../lib/stats'), M = require('../lib/macro'), C = require('../lib/causal'), A = require('../lib/alerts'), FR = require('../lib/fragility'), D = require('../lib/detective'), S = require('../lib/store');
test.after(() => { S.close(); fs.rmSync(process.env.FS_HOME, { recursive: true, force: true }) });
const near = (a, b, e = 1e-9) => eq.ok(Math.abs(a - b) < e, `${a} khác ${b}`);
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - .5 };
const weekly = (n, f) => Array.from({ length: n }, (_, i) => [X.addDays('2016-01-01', i * 7), f(i)]);

test('stats: hệ số tương quan, trung vị, asOf không nhìn trước tương lai', () => {
  near(X.corr([1, 2, 3, 4], [2, 4, 6, 8]), 1); near(X.median([3, 1, 2, 10]), 2.5);
  const s = [['2026-01-01', 1], ['2026-01-10', 2]];
  eq.equal(X.asOf(s, '2026-01-09'), 1); eq.equal(X.asOf(s, '2025-12-31'), null); eq.equal(X.asOf(s, '2026-03-01'), null);
});
test('testEdge: quan hệ thật được ủng hộ, ngược dấu bị bác, nhiễu là yếu, ít dữ liệu không kết luận', () => {
  let a = 100, b = 100, c = 100; const P = weekly(520, () => { const e = rnd() * .1; a *= 1 + e; b *= 1 + e * .8 + rnd() * .02; c *= 1 + rnd() * .1; return [a, b, c] }), pick = k => P.map(r => [r[0], r[1][k]]);
  eq.equal(X.testEdge(pick(0), pick(1), { sign: 1 }).verdict, 'support'); eq.equal(X.testEdge(pick(0), pick(1), { sign: -1 }).verdict, 'contra');
  const w = X.testEdge(pick(0), pick(2), { sign: 1 }); eq.ok(Math.abs(w.r) < .3); eq.equal(X.testEdge(pick(0).slice(-60), pick(1).slice(-60)).verdict, 'none');
});
test('macro.grade: đỉnh 5 năm là căng, số cũ bị ghi là cũ', () => {
  const s = weekly(200, i => i), x = { bad: 'high', by: 'level', age: 10 }, last = s.at(-1)[0];
  eq.equal(M.grade(x, s, last).state, 'stress'); eq.equal(M.grade({ ...x, bad: 'low' }, s, last).state, 'ok');
  eq.equal(M.grade(x, s, X.addDays(last, 40)).state, 'stale'); eq.equal(M.grade(x, [], last).state, 'none');
});
test('macro.setManual: bắt buộc nguồn, ngày và số hợp lệ', () => {
  const id = M.I.find(i => i.man).id, ok = { id, date: '2026-12-01', value: '5.2', src: 'SBV' };
  eq.ok(M.setManual(ok).ok); eq.ok(!M.setManual({ ...ok, src: ' ' }).ok); eq.ok(!M.setManual({ ...ok, value: 'abc' }).ok); eq.ok(!M.setManual({ ...ok, date: '2099-01-01' }).ok); eq.ok(!M.setManual({ ...ok, id: 'US10Y' }).ok);
});
test('causal: mọi cú sốc dựng được, đảo chiều thì mọi nút đảo chiều', () => {
  for (const s of C.SHOCKS) { const u = C.chain(s.id, 1), d = C.chain(s.id, -1); eq.ok(s.rev.length > 20); eq.ok(Math.max(...u.nodes.map(n => n.order)) >= 2, s.id);
    u.nodes.forEach(n => { eq.equal(d.nodes.find(m => m.id === n.id).dir, -n.dir); eq.ok(n.label) }); u.edges.forEach(e => eq.ok(e.how && e.breaks)) }
});
test('alerts.seriesRules: lãi suất nhảy thì báo, đi ngang thì im', () => {
  const mk = v => Array.from({ length: 60 }, (_, i) => [X.addDays('2026-10-01', i), v(i)]);
  eq.ok(A.seriesRules(k => k === 'US10Y' ? mk(i => i < 45 ? 4 : 4.6) : []).some(a => a.kind === 'rate' && a.sev === 3)); eq.equal(A.seriesRules(() => mk(() => 4)).length, 0);
});
test('fragility.leverage: ngưỡng gọi ký quỹ và mất hết vốn', () => {
  const l = FR.leverage(100, 40, .3); near(l.call, 1 - 40 / 70); near(l.wipe, .6); near(l.times, 100 / 60); eq.equal(FR.leverage(100, 0).ratio, 0);
});
test('fragility.dims: danh mục một mã vay nợ là dễ gãy', () => {
  const L = FR.dims({ topW: 1, effN: 1, lev: FR.leverage(100, 50), cashW: 0, slow: null, corrCalm: null, corrBad: null, coinW: 0 }), g = k => L.find(d => d.id === k).lv;
  eq.equal(g('con'), 'high'); eq.equal(g('lev'), 'high'); eq.equal(g('cash'), 'high'); eq.equal(g('cor'), 'na'); eq.equal(g('coin'), 'low');
});
test('detective.credibility: chỉ kết luận khi hai cơ sở thuế cùng ý', () => {
  const T = [2021, 2022, 2023].map(y => ({ y, pbt: 100, np: 80, rev: 1 })), p = (y, a, b) => ({ fiscalYear: y, profitBefTaxEst: a, profitAftTaxEst: b });
  const c = D.credibility([p(2021, 100, 80), p(2022, 200, 160), p(2023, 100, 200)], T); eq.deepEqual(c.rows.map(r => r.v), ['mixed', 'miss', 'met']); eq.equal(c.met, 1);
  eq.equal(D.credibility([p(2021, 100, 80)], T).label, 'Chưa đủ số năm để đánh giá');
});
test('detective.addCommit: không nhận cam kết thiếu nguồn', () => {
  const j = { symbol: 'HPG', year: 2026, said: 'Chạy thử lò', src: 'ĐHCĐ' }; eq.ok(!D.addCommit({ ...j, src: '' }).ok); eq.ok(!D.addCommit({ ...j, symbol: '../x' }).ok); eq.ok(D.addCommit(j).ok);
  const l = S.listCommit('HPG'); eq.equal(l.length, 1); eq.equal(l[0].plan, null);
});
test('alerts: Fed đổi lãi suất 15 ngày trước vẫn được báo, đổi 60 ngày trước thì không', () => {
  const mk = k => id => id === 'EFFR' ? Array.from({ length: 90 }, (_, i) => [X.addDays('2026-09-20', i), i < 90 - k ? 3.88 : 4.14]) : [];
  eq.ok(A.seriesRules(mk(15)).some(a => a.kind === 'policy' && a.sev === 3)); eq.equal(A.seriesRules(mk(60)).length, 0);
});

test('hết credit không bị báo nhầm là chưa đăng nhập', () => {
  const { cliErr } = require('../lib/agent');
  eq.equal(cliErr('Failed to authenticate. API Error: 401 {"error":"Tài khoản đã hết credit khả dụng. Vui lòng nạp thêm hoặc đổi mã."}'), 'credit');
  eq.equal(cliErr('Credit balance is too low'), 'credit');
  eq.equal(cliErr("Claude Code can't use your Claude subscription, usually because a payment is past due · Pay or renew at https://claude.ai/settings/billing"), 'billing');
  eq.equal(cliErr('Invalid API key · Please run /login'), 'not_signed_in');
  eq.equal(cliErr('Claude usage limit reached'), 'limit');
});

test('gọi Claude không mang theo địa chỉ hay khóa trung gian', () => {
  const { cliEnv } = require('../lib/agent');
  eq.deepEqual(cliEnv({ PATH: 'x', ANTHROPIC_BASE_URL: 'https://trung-gian', ANTHROPIC_AUTH_TOKEN: 'a', ANTHROPIC_API_KEY: 'b' }), { PATH: 'x' });
});
