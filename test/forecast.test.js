const os = require('os'), path = require('path'), fs = require('fs');
process.env.FS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-fc-'));
const test = require('node:test'), eq = require('node:assert/strict'), F = require('../lib/forecast'), S = require('../lib/store'), X = require('../lib/stats');
test.after(() => { S.close(); fs.rmSync(process.env.FS_HOME, { recursive: true, force: true }) });
const fc = (id, last, lo = 95, hi = 105) => [{ id, n: id, last, rows: [{ h: '1 tuần', lo, hi }] }], get = id => S.listForecasts().filter(r => r.id === id);
test('ghi một lần mỗi phiên, lần sau không đè', () => {
  const b = { A: [['2026-01-05', 100]] }; eq.equal(F.record('rule', fc('A', 100), b), 1); eq.equal(F.record('rule', fc('A', 120, 110, 130), b), 0);
  eq.equal(get('A')[0].lo, 95); eq.equal(get('A')[0].due, '2026-01-12'); eq.equal(F.record('rule', fc('A', 100, 105, 95), { A: [['2026-01-06', 1]] }), 0);
});
test('chỉ chấm khi đã có phiên sau hạn, và chấm một lần', () => {
  F.resolve({ A: [['2026-01-05', 100], ['2026-01-12', 103]] }); eq.equal(get('A')[0].status, 'open');
  F.resolve({ A: [['2026-01-05', 100], ['2026-01-12', 104], ['2026-01-13', 90]] }); eq.equal(get('A')[0].out, 104);
  F.resolve({ A: [['2026-01-12', 1], ['2026-01-14', 1]] }); eq.equal(get('A')[0].out, 104);
});
test('nghỉ lễ dùng phiên trước hạn; cả kỳ không giao dịch hoặc mất dữ liệu thì bỏ', () => {
  for (const id of ['B', 'C', 'D']) F.record('rule', fc(id, 100), { [id]: [['2026-02-10', 100]] });
  F.resolve({ B: [['2026-02-10', 100], ['2026-02-13', 98], ['2026-02-23', 120]], C: [['2026-02-10', 100], ['2026-02-23', 120]], D: [['2026-06-01', 50]] });
  eq.equal(get('B')[0].out, 98); eq.equal(get('C')[0].status, 'void'); eq.equal(get('D')[0].status, 'void');
});
test('điểm: trong khoảng, rơi dưới, vượt trên, độ rộng', () => {
  const s = F.summary([104, 90, 101, 120].map(out => ({ out, base: 100, lo: 95, hi: 105, base_date: '2026-01-05' })), '1 tuần');
  eq.deepEqual([s.cover, s.below, s.above, s.windows, s.verdict], [.5, .25, .25, 1, 'wait']); eq.ok(Math.abs(s.width - .1) < 1e-9);
});
test('kết luận theo đợt độc lập, và phân biệt hẹp, rộng, chuẩn', () => {
  const v = (n, step, hit) => F.summary(Array.from({ length: n }, (_, i) => ({ base: 100, lo: 95, hi: 105, out: hit(i) ? 100 : 200, base_date: X.addDays('2026-01-01', i * step) })), '1 tuần').verdict;
  eq.equal(v(70, 1, () => true), 'wait'); // 70 dự báo, chỉ 10 đợt
  eq.equal(v(60, 7, i => i % 3), 'ok'); eq.equal(v(60, 7, i => i % 3 === 0), 'narrow'); eq.equal(v(60, 7, i => i % 20), 'wide'); eq.equal(v(12, 7, i => i % 2), 'unsure');
});
test('đọc khoảng giá của Claude, bỏ mã lạ, khoảng ngược hoặc không chứa giá hiện tại', () => {
  const base = [{ id: 'VNI', n: 'VN-Index', last: 1500 }, { id: 'BTC', n: 'Bitcoin', last: 5 }, { id: 'SPX', n: 'S&P', last: 7000 }];
  const r = F.parseClaude('Nhận định.\nDUBAO=[{"id":"VNI","r":[[1450,1550],[1400,1600],[1300,1700]]},{"id":"XXX","r":[[1,2],[1,2],[1,2]]},{"id":"BTC","r":[[6,4],[4,6],[4,6]]},{"id":"SPX","r":[[7100,7200],[1,9999],[1,9999]]}]', base);
  eq.equal(r.text, 'Nhận định.'); eq.deepEqual(r.fs.map(f => [f.id, f.last, f.rows[2].hi]), [['VNI', 1500, 1700]]);
  eq.equal(F.parseClaude('Không có dòng.', base).fs.length, 0); eq.equal(F.parseClaude('A\nDUBAO=[hỏng]', base).fs.length, 0);
});
test('Agent không còn đoán hướng', () => { const [r] = require('../lib/agent').rule.rowsOf({ g: 'us', vol: .01, last: 100, score: 3, rsi: 50 }); eq.deepEqual(Object.keys(r), ['h', 'lo', 'hi']) });
test('nguồn tạm thiếu giá ngày hạn: chờ, không chốt bằng giá hôm trước', () => {
  F.record('rule', fc('E', 100), { E: [['2026-03-02', 100]] }); const b = [['2026-03-02', 100], ['2026-03-08', 101], ['2026-03-10', 103]];
  F.resolve({ E: b }); eq.equal(get('E')[0].status, 'open'); F.resolve({ E: [b[0], b[1], ['2026-03-09', 99], b[2]] }); eq.equal(get('E')[0].out, 99);
});
