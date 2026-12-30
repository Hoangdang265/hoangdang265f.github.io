const test = require('node:test'), eq = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm'), P = path.join(__dirname, '..', 'public'), rd = f => fs.readFileSync(path.join(P, f), 'utf8');
const own = [...rd('index.html').matchAll(/<script src="([\w./-]+)"/g)].map(m => m[1]).filter(f => !f.startsWith('vendor/'));
test('các tệp giao diện không khai báo trùng tên (trùng là trang trắng)', () => { eq.ok(own.length >= 8); new vm.Script(own.map(f => rd(f)).join('\n;\n')) });
test('mỗi màn hình có biểu tượng và màu nhóm', () => { const keys = [...rd('app.js').match(/const TABS=\[(.*)\];/)[1].matchAll(/\['(\w+)'/g)].map(m => m[1]), ui = rd('ui.js'), css = rd('theme.css'); eq.ok(keys.length >= 14); for (const k of keys) { eq.match(ui, new RegExp(`[ ,]${k}:'<`), k); eq.match(css, new RegExp(`\\.t-${k}\\b`), k) } });
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] }, cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) };
test('chữ và màu nhấn đạt tương phản 4.5:1 trên nền kính sáng nhất, và chữ tối đạt trên nút màu', () => { const v = n => rd('theme.css').match(new RegExp(`--${n}:(#[0-9a-f]{6})\\b`))[1]; for (const n of ['tx', 'mut', 'up', 'dn', 'warn', 'ice', 'vio', 'amb', 'pnk']) eq.ok(cr(v(n), '#1f2a48') >= 4.5, n); for (const n of ['ice', 'vio', 'amb', 'pnk']) eq.ok(cr(v(n), '#05070f') >= 7, n) });
/* Trang Hôm nay: xếp hạng điều cần để ý */
const att = (() => { const s = rd('today.js'), i = s.indexOf('function attention('), j = s.indexOf('\nconst put='); return vm.runInNewContext(`const MAXW=.35;${s.slice(i, j)};attention`) })();
const row = (id, w, chg, g = 'vn') => ({ a: { id, name: id, g }, w, chg, hold: true });
test('việc khẩn đứng đầu, kèm việc nên làm; cú sốc đã có thông báo thì không lặp lại', () => {
  const l = att({ n: [{ level: 2, key: 'b', n: 'B', facts: ['f'], now: [] }, { level: 3, key: 'a', n: 'A', facts: ['f'], now: [{ t: 'kiểm tra khoản vay' }], chain: ['oil', 1] }], shocks: [{ id: 'oil', n: 'Giá dầu', active: { on: true, dir: 1 } }, { id: 'fed', n: 'Fed', active: { on: true, dir: 1 } }, { id: 'x', n: 'X', active: null }] });
  eq.equal(l[0].t, 'A'); eq.equal(l[0].lv, 'high'); eq.match(l[0].why, /kiểm tra khoản vay/); eq.equal(l.length, 3); eq.ok(!l.some(x => /Giá dầu/.test(x.t))) });
test('mã đang giữ biến động mạnh được báo một lần, đứng trên tín hiệu của mã không giữ', () => {
  const port = { rows: [row('FPT', .3, -.061), row('BTC', .1, .06, 'coin')], maxw: .3, grp: {} }, l = att({ port, sig: [{ id: 'FPT', sev: 3, t: 'FPT giảm.' }, { id: 'SPX', sev: 2, t: 'S&P 500 tăng.' }, { id: 'SPX', sev: 2, t: 'S&P 500 khác.' }] });
  eq.equal(l.length, 2); eq.match(l[0].t, /FPT giảm 6\.1%/); eq.equal(l[1].lv, 'info') });
test('cảnh báo tập trung trên 35%, tiền mã hóa trên 20%, vay có thể bị gọi ký quỹ; yên ổn thì danh sách rỗng', () => {
  const port = { rows: [row('HPG', .5, 0), row('BTC', .25, 0, 'coin')], maxw: .5, grp: { 'Tiền mã hóa': .25 } }, l = att({ port, frag: { lev: { ratio: .5 }, scen: [{ n: 'COVID', call: true }] } });
  eq.deepEqual([...l].map(x => x.lv), ['high', 'mid', 'mid']); eq.match(l[1].t, /HPG chiếm 50%/); eq.equal(att({}).length, 0); eq.equal(att({ stress: ['a', 'b'] }).length, 0); eq.equal(att({ stress: ['a', 'b', 'c'] }).length, 1) });
test('không có lời khuyên mua bán trong trang Hôm nay', () => eq.ok(!/nên (mua|bán)|mua thêm|chốt lời|cắt lỗ/i.test(rd('today.js'))));
test('menu chỉ có bốn mục; mọi màn còn lại đều có lối vào từ Tra cứu', () => { const c = rd('app.js'), m = c.match(/const NAV=\[(.*?)\]/)[1].split(','); eq.equal(m.length, 4); const t = vm.runInNewContext(c.match(/const TABS=(\[.*\]);/)[1]); t.forEach(x => { eq.equal(x.length, 4); if (!m.includes(`'${x[0]}'`)) eq.notEqual(x[2], 'Chính') }) });
