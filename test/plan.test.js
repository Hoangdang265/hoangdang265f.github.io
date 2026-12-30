const test = require('node:test'), eq = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
process.env.FS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-pl-')); process.env.AGENT_NO_LLM = '1';
const N = require('../lib/plan'), S = require('../lib/store'), P = require('../lib/playbook'), M = require('../lib/macro');
test.after(() => { S.close(); fs.rmSync(process.env.FS_HOME, { recursive: true, force: true }) });
const it = (t, o = {}) => ({ t, why: 'Vì có số liệu.', ...o });
test('đọc bản Claude viết: bỏ lời khuyên giao dịch, màn hình lạ và mục hỏng', () => {
  const p = N.parse('Đây: ' + JSON.stringify({ sum: 'Tỷ giá tăng 1%.', now: [it('Bán bớt VIC'), it('Mua thêm vàng'), it('Kiểm tra khoản vay', { tab: 'frag' }), null, { t: 'thiếu lý do' }], prep: [it('Đặt mức canh giá HPG', { tab: 'constructor' }), it('Giảm tỷ trọng coin'), it('Rà lại', { why: 'Bạn nên bán FPT.' })] }));
  eq.deepEqual(p.now.map(x => x.t), ['Kiểm tra khoản vay']); eq.equal(p.now[0].tab, 'frag'); eq.deepEqual(p.prep.map(x => [x.t, x.tab]), [['Đặt mức canh giá HPG', '']]); eq.equal(N.parse('không phải JSON'), null); eq.equal(N.parse('{"sum":"x"}'), null) });
test('mô tả diễn biến thị trường không bị nhầm là lời khuyên', () => eq.equal(N.parse(JSON.stringify({ sum: 'Yên ổn.', prep: [it('Đọc lại báo cáo của MSN', { why: 'Khối ngoại bán ra 5 phiên liền.' })] })).prep.length, 1));
test('chỉ gọi Claude khi tình hình đổi và đủ 60 phút, hoặc bản cũ quá 6 giờ', () => { const t = 1e12, l = { at: t, sig: 'a' }, m = 6e4; eq.ok(N.due(null, 'a', t)); eq.ok(!N.due(l, 'b', t + 30 * m)); eq.ok(N.due(l, 'b', t + 61 * m)); eq.ok(!N.due(l, 'a', t + 300 * m)); eq.ok(N.due(l, 'a', t + 361 * m)) });
test('bản theo quy tắc: khẩn thì làm ngay, chỉ số căng thì chuẩn bị, yên ổn thì không tạo việc gấp', () => {
  const b = P.book().find(x => x.topic === 'vnd_up'), r = N.rule([{ ...b, status: 'open', level: 3 }], []); eq.ok(r.now.length && r.prep.length); eq.equal(new Set([...r.now, ...r.prep].map(x => x.id)).size, r.now.length + r.prep.length);
  const s = N.rule([], [{ id: 'OIL', n: 'Dầu Brent', state: 'stress' }]); eq.equal(s.now.length, 0); eq.match(s.prep[0].when, /Dầu Brent/); eq.equal(N.rule([], []).now.length, 0);
  for (const k in N.HINT) { eq.ok(P.STEP[N.HINT[k]], k); eq.ok(M.I.some(i => i.id === k), k) } for (const k in P.STEP) eq.ok(!N.TRADE.test(P.STEP[k][0]), k) });
test('đánh dấu đã làm được nhớ, mã sai thì từ chối', () => { const x = N.view().prep[0]; eq.ok(N.setDone(x.id, x.t, true)); eq.ok(N.view().prep[0].done); eq.ok(N.setDone(x.id, x.t, false)); eq.ok(!N.view().prep[0].done); eq.ok(!N.setDone(x.id, 'chữ khác', true)) });
test('lời nhắc cấm khuyên giao dịch và không chứa số lượng, giá vốn', () => { const s = N.prompt({ today: 'x', watch: ['FPT'], notices: [], items: [], done: [], prev: [] }); eq.match(s, /TUYỆT ĐỐI không bảo mua, bán/); eq.ok(!/DANH MỤC CỦA/.test(s)) });
