const os = require('os'), path = require('path'), fs = require('fs');
process.env.FS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-ad-'));
const test = require('node:test'), eq = require('node:assert/strict'), A = require('../lib/advice'), R = require('../public/rules'), S = require('../lib/store'), X = require('../lib/stats');
test.after(() => { S.close(); fs.rmSync(process.env.FS_HOME, { recursive: true, force: true }) });
let seed = 5; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 - .5 };
let v = 100; const a = { id: 'T', n: 'Thử', g: 'vn' }, bars = Array.from({ length: 700 }, (_, i) => [X.addDays('2010-01-01', i * 7), v *= 1 + rnd() * .12]), W = A.walk(a, bars);
test('không nhìn trước: đổi giá về sau, nhãn và khoảng giá trước đó giữ nguyên', () => {
  const D = bars[400][0], fake = bars.map(([d, x]) => [d, d > D ? x * 5 : x]), t = w => w.rows.filter(r => r.date <= D).map(r => [r.h, r.date, r.tag]), g = w => w.range.filter(r => r.base_date <= D).map(r => [r.lo, r.hi]);
  eq.ok(t(W).length > 500); eq.deepEqual(t(A.walk(a, fake)), t(W)); eq.deepEqual(g(A.walk(a, fake)), g(W));
});
test('nhãn trùng với quy tắc giao diện đang dùng', () => {
  const r = W.rows.filter(r => r.h === '12 tháng').at(-1), i = bars.findIndex(b => b[0] === r.date); eq.equal(r.tag, R.analyze(a, bars.slice(i - 260, i + 1).map(b => ({ close: b[1] }))).tag);
});
test('kết quả tương lai tính đúng số tuần', () => { const r = W.rows.find(r => r.h === '3 tháng'), i = bars.findIndex(b => b[0] === r.date); eq.ok(Math.abs(r.r - Math.log(bars[i + 13][1] / bars[i][1])) < 1e-12) });
test('canh xu hướng: luôn trên trung bình thì bằng mua đều, luôn dưới thì giữ toàn tiền mặt', () => {
  const cl = bars.map(b => b[1]), k = t => cl.map(() => ({ x: { trend: t } })), all = A.dca(cl, k(true)), none = A.dca(cl, k(false)); eq.equal(all.ratio, 1); eq.equal(all.dd, all.ddRule); eq.equal(none.ddRule, 0); eq.equal(none.idle, 1);
});
test('kiểm định: nhiều dòng trong ít đợt thì chưa kết luận; lệch đều qua nhiều đợt thì có', () => {
  const mk = (n, step, z) => Array.from({ length: n }, (_, i) => ({ date: X.addDays('2010-01-01', i * step), z: z + rnd() * .2 }));
  eq.equal(A.test(mk(300, 1, 1), 91).sign, null); eq.equal(A.test(mk(300, 7, .5), 91).sign, 1); eq.equal(A.test(mk(300, 7, -.5), 91).sign, -1); eq.equal(A.test(mk(300, 7, 0), 91).sign, 0);
});
test('thẻ danh mục không còn xác suất tăng', () => { const x = R.analyze(a, bars.slice(-261).map(b => ({ close: b[1] }))), r = R.verdict({ a, e: { qty: 1 }, pl: .1, price: 10 }, x, .1); eq.ok(!('p' in r) && r.lo < 10 && r.hi > 10) });

test('mô tả trạng thái không chứa lời khuyên; đủ mọi trạng thái', () => {
  const bad = /nên |mua|bán|chốt|cắt lỗ|nắm giữ|tích lũy|cân nhắc|khuyến nghị|chờ /i, seen = new Set(), mk = f => Array.from({ length: 261 }, (_, i) => ({ close: f(i) }));
  const S0 = [mk(i => 100 + i * .1 + (i % 2) * 2), mk(i => 100 + i * i * i / 1e5), mk(i => 300 - i), mk(i => 100 - (i > 200 ? 8 : 0) + (i % 2)), mk(i => i < 60 ? 200 : 90 + i * .1 + (i % 2) * 2)];
  for (const w of S0) for (const g of ['vn', 'coin', 'fx']) { const x = R.analyze({ g }, w); seen.add(x.tag); for (const s of [x.tag, ...x.why]) eq.ok(!bad.test(s), s);
    for (const qty of [0, 1]) for (const pl of [null, .8, -.5]) for (const wt of [.1, .5]) { const r = R.verdict({ a: { g }, e: { qty }, pl, price: x.last }, x, wt); eq.equal(r.tag, x.tag); eq.equal(!!r.risk, qty > 0 && wt > .35); for (const s of r.why.slice(1)) eq.ok(!bad.test(s), s) } }
  eq.equal(seen.size, 5, [...seen].join('; '));
});
test('cảnh báo tập trung vẫn hiện khi mã chưa đủ lịch sử giá', () => { const r = R.verdict({ a, e: { qty: 1 }, pl: null, price: 10 }, null, .6); eq.match(r.risk, /60%/) });
