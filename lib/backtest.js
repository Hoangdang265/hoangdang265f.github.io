// Chấm thử quá khứ: chạy ĐÚNG hàm dự báo của Agent trên giá cũ, mỗi ngày chỉ thấy giá đến ngày đó.
// Kết quả nằm riêng trong kv 'backtest-range', không bao giờ ghi vào bảng forecasts (điểm thật).
const crypto = require('crypto');
const F = require('./fetcher'), X = require('./stats'), S = require('./store'), L = require('./forecast'), agent = require('./agent');
const YEARS = 10, LOOK = 365; // LOOK: Agent cũng chỉ tải 1 năm giá
const sig = () => crypto.createHash('sha1').update([agent.rule.stats, agent.rule.forecast, agent.rule.rowsOf].map(String).join()).digest('hex').slice(0, 10);

// Giá tỷ giá lỗi: nhảy trên 3% rồi bật lại ngay phiên sau
const clean = (b, g) => g !== 'fx' ? b : b.filter((r, i) => { if (!i || i === b.length - 1) return true; const a = Math.log(r[1] / b[i - 1][1]), c = Math.log(b[i + 1][1] / r[1]); return !(Math.abs(a) > .03 && Math.abs(c) > .03 && a * c < 0) });

function walk(a, bars) {
  const out = [], n = bars.length, cl = bars.map(r => r[1]), start = X.addDays(bars[0][0], LOOK); let lo = 0;
  for (let i = 0; i < n; i++) {
    const d = bars[i][0], from = X.addDays(d, -LOOK); while (bars[lo][0] < from) lo++; if (d < start || i - lo < 200) continue;
    for (const r of agent.rule.rowsOf(agent.rule.stats(a, { cl: cl.slice(lo, i + 1) }))) {
      const due = X.addDays(d, L.DAYS[r.h]); if (bars[n - 1][0] <= due) continue; let e = i; while (bars[e + 1][0] <= due) e++; // chưa đến hạn thì bỏ
      if (e > i) out.push({ id: a.id, name: a.n, h: r.h, base_date: d, out_date: bars[e][0], base: cl[i], out: cl[e], lo: r.lo, hi: r.hi });
    }
  }
  return out;
}
function report(rows) {
  const table = [], assets = [];
  for (const h of Object.keys(L.DAYS)) { const R = rows.filter(r => r.h === h); if (!R.length) continue; table.push({ h, ...L.summary(R, h) });
    for (const id of [...new Set(R.map(r => r.id))]) { const Q = R.filter(r => r.id === id); assets.push({ id, name: Q[0].name, h, from: Q[0].base_date, ...L.summary(Q, h) }) } }
  return { table, assets, from: rows.map(r => r.base_date).sort()[0], to: rows.map(r => r.out_date).sort().at(-1), total: rows.length };
}
let busy = null;
async function run() {
  if (busy) return busy;
  return busy = (async () => {
    const miss = [], rows = (await F.pool(agent.rule.universe, 5, async a => { try { const b = clean(a.s === 'VNINDEX' ? await F.vnPrice(a.s, YEARS) : await F.yahoo(a.s, YEARS + 'y'), a.g); await new Promise(r => setImmediate(r)); return walk(a, b) } catch (e) { miss.push(a.n + ': ' + e.message); return [] } })).flat();
    if (!rows.length) return { ok: false, err: 'Không tải được giá quá khứ. ' + miss.join('; ') };
    const j = { ...report(rows), miss, at: Date.now(), sig: sig() }; S.kvSet('backtest-range', j); return { ok: true, ...j };
  })().finally(() => { busy = null });
}
const last = () => { const j = S.kvGet('backtest-range'); return j ? { ok: true, ...j, stale: j.sig !== sig() } : { ok: true, empty: true } };
module.exports = { run, last, walk, report, clean };
