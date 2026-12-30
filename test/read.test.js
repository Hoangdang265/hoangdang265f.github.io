const test = require('node:test'), eq = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { CHAPTERS, LESSONS, NEWSMAP } = require('../public/data/lessons.js'), { TALES } = require('../public/data/tales.js'), src = fs.readFileSync(path.join(__dirname, '../public/read.js'), 'utf8');
const fn = n => { const i = src.indexOf(`function ${n}(`); return new Function(src.slice(i, src.indexOf('\n', i)) + `;return ${n}`)() };
const calc = (id, v) => LESSONS.find(l => l.id === id).calc.f(v).replace(/<[^>]+>/g, '');
test('bài đọc đủ phần, mã không trùng, liên kết đều có đích', () => {
  const ids = [...LESSONS, ...TALES].map(x => x.id); eq.equal(new Set(ids).size, ids.length); const M = require('../lib/macro').I.map(i => i.id);
  LESSONS.forEach(l => { eq.ok(CHAPTERS[l.ch] && l.hook && l.tip && l.parts.length >= 3, l.id); eq.ok(l.quiz[1][l.quiz[2]] && l.quiz[3], l.id); if (l.live) eq.ok(M.includes(l.live), l.live) });
  TALES.forEach(t => { eq.ok(t.hook && t.note && t.parts.length >= 3 && t.src.length >= 2, t.id); eq.ok(LESSONS.some(l => l.id === t.ls), t.id) }); NEWSMAP.forEach(([, id]) => eq.ok(ids.includes(id), id)) });
test('số trong ví dụ tính đúng', () => {
  eq.match(calc('laikep', 10), /197/); eq.match(calc('laikep', 20), /387/); eq.match(calc('laikep', 30), /761/); eq.match(calc('lamphat', 4), /46 /); eq.match(calc('chiso', .2), /720/); eq.match(calc('chiso', 2), /432/); eq.match(calc('traiphieu', 7), /86 /); eq.match(calc('traiphieu', 5), /100 đồng/); eq.match(calc('lo50', 50), /100%/); eq.match(calc('lo50', 30), /42,9%/); eq.match(calc('margin', 30), /60%/); eq.match(calc('thanhkhoan', 20), /2,5%/); eq.match(calc('pe', 15), /6,7/);
  let lo = 0, hi = .1; for (let i = 0; i < 60; i++) { const r = (lo + hi) / 2, pv = 11.2 * (1 - (1 + r) ** -12) / r; pv > 120 ? lo = r : hi = r } eq.ok(lo * 12 > .21 && lo * 12 < .22, 'lãi phẳng 1% ~ ' + lo * 12) });
test('không khuyên mua bán', () => eq.ok(!/bạn nên (mua|bán)|hãy (mua|bán)|nên mua vào|chốt lời ngay/i.test(JSON.stringify([LESSONS, TALES]))));
test('câu chuyện trong ngày: ưu tiên bài chưa đọc; chuỗi ngày đọc đếm đúng', () => { const p = fn('pickDay'), s = fn('streakOf'), l = 'abcde'.split('').map(id => ({ id }));
  eq.equal(p(l, 3, () => false).id, p(l, 3, () => false).id); eq.equal(p(l, 0, id => id === 'a').id, 'b'); eq.ok(p(l, 2, () => true)); eq.equal(s([8, 9, 10], 10), 3); eq.equal(s([8, 9], 10), 2); eq.equal(s([7, 8], 10), 0); eq.equal(s([], 10), 0) });
test('tin gợi ý đúng bài', () => { const f = t => (NEWSMAP.find(([r]) => r.test(t)) || [])[1]; eq.equal(f('Fed giữ nguyên lãi suất'), 'laisuat'); eq.equal(f('Khối ngoại bán ròng 800 tỷ'), 'thanhkhoan'); eq.equal(f('Giá vàng lập đáy'), 'nixon'); eq.equal(f('Trường học khai giảng'), undefined) });
