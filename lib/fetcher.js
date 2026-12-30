// Lớp tải dữ liệu chung: thời gian chờ, bộ nhớ đệm, giới hạn số kết nối cùng lúc.
const BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36';
const cache = new Map(), inflight = new Map(); let active = 0; const waiting = [];
async function slot(fn) { if (active >= 6) await new Promise(r => waiting.push(r)); active++; try { return await fn() } finally { active--; const n = waiting.shift(); if (n) n() } }
async function get(url, { type = 'json', ttl = 150000, timeout = 15000, ua = BROWSER } = {}) {
  const h = cache.get(url); if (h && Date.now() - h.t < ttl) return h.v;
  if (inflight.has(url)) return inflight.get(url);
  const p = slot(async () => {
    const r = await fetch(url, { headers: { 'user-agent': ua, accept: '*/*' }, signal: AbortSignal.timeout(timeout) });
    if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + new URL(url).hostname);
    const v = type === 'json' ? await r.json() : await r.text();
    if (cache.size > 300) cache.delete(cache.keys().next().value);
    cache.set(url, { t: Date.now(), v }); return v;
  }).finally(() => inflight.delete(url));
  inflight.set(url, p); return p;
}
const iso = t => new Date(t).toISOString().slice(0, 10);
const VN = 'https://api-finfo.vndirect.com.vn/v4/';
const vnd = (path, o) => get(VN + path, o).then(j => j.data || []);
// FRED chặn chuỗi nhận dạng kiểu trình duyệt nên dùng tên khách chung.
async function fred(id, from) {
  const t = await get(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}&cosd=${from}`, { type: 'text', ttl: 36e5, timeout: 25000, ua: 'curl/8.0' });
  return t.trim().split('\n').slice(1).map(l => l.split(',')).filter(x => x[1] && x[1] !== '.').map(([d, v]) => [d, +v]);
}
async function yahoo(sym, range = '10y') {
  const j = await get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=1d`, { ttl: 6e5 });
  const c = j.chart.result[0], q = c.indicators.quote[0], off = c.meta.gmtoffset || 0, m = new Map();
  (c.timestamp || []).forEach((t, i) => { if (q.close[i] != null) m.set(iso((t + off) * 1000), q.close[i]) });
  return [...m];
}
async function vnPrice(sym, years = 10) {
  const now = Math.floor(Date.now() / 36e5) * 3600, j = await get(`https://dchart-api.vndirect.com.vn/dchart/history?symbol=${encodeURIComponent(sym)}&resolution=D&from=${now - Math.round(years * 365.25) * 86400}&to=${now + 86400}`, { ttl: 6e5 });
  if (j.s !== 'ok') throw new Error('Không có giá ' + sym);
  return j.t.map((t, i) => [iso(t * 1000), j.c[i]]);
}
async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]) } })); return out }
module.exports = { get, vnd, fred, yahoo, vnPrice, pool, iso, BROWSER };
