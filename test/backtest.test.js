const os = require('os'), path = require('path'), fs = require('fs');
process.env.FS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-bt-'));
const test = require('node:test'), eq = require('node:assert/strict'), B = require('../lib/backtest'), S = require('../lib/store'), X = require('../lib/stats'), agent = require('../lib/agent');
test.after(() => { S.close(); fs.rmSync(process.env.FS_HOME, { recursive: true, force: true }) });
let seed = 11; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 - .5 };
let v = 100; const bars = Array.from({ length: 1500 }, (_, i) => [X.addDays('2020-01-01', i), v *= 1 + rnd() * .04]), a = { id: 'BTC', n: 'Thử', g: 'coin' }, R = B.walk(a, bars);
test('không nhìn trước: đổi mọi giá sau ngày D, khoảng giá đến ngày D giữ nguyên', () => {
  const D = bars[1000][0], fake = bars.map(([d, x]) => [d, d > D ? x * (3 + rnd()) : x]), pick = r => [r.h, r.base_date, r.lo, r.hi], A = R.filter(r => r.base_date <= D).map(pick);
  eq.ok(A.length > 1500); eq.deepEqual(B.walk(a, fake).filter(r => r.base_date <= D).map(pick), A);
});
test('trùng khớp dự báo Agent đưa ra nếu chạy đúng ngày đó', () => {
  const r = R.filter(r => r.h === '1 tháng').at(-1), i = bars.findIndex(b => b[0] === r.base_date), w = bars.slice(0, i + 1).filter(b => b[0] >= X.addDays(r.base_date, -365)).map(b => b[1]), live = agent.rule.rowsOf(agent.rule.stats(a, { cl: w }))[1];
  eq.equal(r.hi, live.hi); eq.equal(r.lo, live.lo);
});
test('chấm bằng giá đúng ngày hạn, bỏ dự báo chưa đến hạn', () => {
  for (const r of R) if (r.h === '1 tuần') { eq.equal(r.out_date, X.addDays(r.base_date, 7)); eq.ok(r.out_date < bars.at(-1)[0]) }
});
test('giá chạy một chiều kéo dài: khoảng giá bị chấm là quá hẹp', () => {
  let q = 100, k = 5; const r = () => { k = k * 16807 % 2147483647; return k / 2147483647 - .5 }, b = Array.from({ length: 1500 }, (_, i) => [X.addDays('2020-01-01', i), q *= 1 + (Math.floor(i / 90) % 2 ? -.01 : .01) + r() * .01]);
  eq.equal(B.report(B.walk(a, b)).table.find(x => x.h === '1 tháng').verdict, 'narrow');
});
test('lọc giá lỗi của tỷ giá, giữ cú nhảy thật; không ghi vào điểm thật', () => {
  const m = l => l.map((x, i) => [X.addDays('2020-01-01', i), x]); eq.equal(B.clean(m([100, 100, 110, 100]), 'fx').length, 3); eq.equal(B.clean(m([100, 100, 110, 110]), 'fx').length, 4); eq.equal(B.clean(m([100, 60, 100]), 'coin').length, 3);
  eq.equal(S.listForecasts().length, 0); eq.equal(B.report(R).assets[0].name, 'Thử');
});
