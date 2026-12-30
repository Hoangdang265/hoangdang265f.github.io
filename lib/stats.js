// Thống kê dùng chung. Hàm thuần, có kiểm thử trong test/.
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, a.length - 1)) };
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null };
function corr(x, y) { const n = x.length; if (n < 3) return null; const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; c += (y[i] - my) ** 2 } return b && c ? a / Math.sqrt(b * c) : null }
// Khoảng tin cậy 95% của r (biến đổi Fisher)
function fisher(r, n) { if (r == null || n < 5) return null; const z = Math.atanh(Math.max(-0.9999, Math.min(0.9999, r))), e = 1.96 / Math.sqrt(n - 3); return [Math.tanh(z - e), Math.tanh(z + e)] }
const pctRank = (a, v) => a.length ? a.filter(x => x < v).length / a.length + a.filter(x => x === v).length / a.length / 2 : null;
const day = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5);
// Giá trị gần nhất tại hoặc trước ngày d; quá cũ hơn maxAge ngày thì coi như thiếu.
function asOf(s, d, maxAge = 10) { let lo = 0, hi = s.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (s[m][0] <= d) { k = m; lo = m + 1 } else hi = m - 1 } return k < 0 || day(d) - day(s[k][0]) > maxAge ? null : s[k][1] }
const addDays = (d, n) => new Date((day(d) + n) * 864e5).toISOString().slice(0, 10);
const chg = (a, b, mode) => mode === 'diff' ? b - a : a > 0 && b > 0 ? Math.log(b / a) : null;
/* Kiểm tra quan hệ x -> y trên các khối 4 tuần KHÔNG chồng lấn. Độ trễ (số khối) phải chọn trước theo cơ chế, không dò tìm độ trễ đẹp nhất.
   Kết luận chỉ "ủng hộ" khi khoảng tin cậy 95% không chứa 0, đúng dấu, và nửa đầu, nửa sau dữ liệu cùng dấu. */
function testEdge(sx, sy, { mx = 'log', my = 'log', lag = 0, sign = 1, block = 28, maxAge = 10 } = {}) {
  if (!sx.length || !sy.length) return { verdict: 'none', n: 0 };
  const end = [sx.at(-1)[0], sy.at(-1)[0]].sort()[0], start = [sx[0][0], sy[0][0]].sort()[1], X = [], Y = [];
  for (let e = end; addDays(e, -block * (lag + 1)) >= start; e = addDays(e, -block)) {
    const y0 = asOf(sy, addDays(e, -block), maxAge), y1 = asOf(sy, e, maxAge), xe = addDays(e, -block * lag), x0 = asOf(sx, addDays(xe, -block), maxAge), x1 = asOf(sx, xe, maxAge);
    if ([x0, x1, y0, y1].includes(null)) continue; const a = chg(x0, x1, mx), b = chg(y0, y1, my); if (a == null || b == null) continue; X.unshift(a); Y.unshift(b);
  }
  const n = X.length; if (n < 24) return { verdict: 'none', n };
  const r = corr(X, Y), ci = fisher(r, n), h = n >> 1, r1 = corr(X.slice(0, h), Y.slice(0, h)), r2 = corr(X.slice(h), Y.slice(h));
  if (r == null) return { verdict: 'none', n };
  const sig = ci[0] > 0 || ci[1] < 0, stable = Math.sign(r1) === Math.sign(r) && Math.sign(r2) === Math.sign(r);
  const mv = X.map((a, i) => a * Y[i] * sign).filter(v => v), hit = mv.length ? mv.filter(v => v > 0).length / mv.length : null; // tỷ lệ giai đoạn hai thứ đi đúng chiều suy luận
  return { n, r, ci, r1, r2, stable, hit, verdict: !sig ? 'weak' : Math.sign(r) !== sign ? 'contra' : stable ? 'support' : 'unstable' };
}
module.exports = { mean, sd, median, corr, fisher, pctRank, asOf, addDays, day, testEdge };
