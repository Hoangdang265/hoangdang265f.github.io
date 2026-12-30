// Finance-skill: máy chủ cục bộ. Chạy: node server.js, rồi mở http://localhost:8080
const [maj, min] = process.versions.node.split('.').map(Number);
if (maj < 22 || (maj === 22 && min < 13)) { console.error('Cần Node.js 22.13 trở lên (bản hiện tại: ' + process.version + '). Tải bản LTS tại https://nodejs.org'); process.exit(1) }
const http = require('http'), fs = require('fs'), path = require('path');
const agent = require('./lib/agent'), zalo = require('./lib/zalo'), gil = require('./lib/gil'), assist = require('./lib/assist'), lan = require('./lib/lan'), macro = require('./lib/macro');
const PORT = +process.env.PORT || 8080, HOST = process.env.HOST || '127.0.0.1', PUB = path.join(__dirname, 'public');
const ALLOW = new Set(['query1.finance.yahoo.com', 'query2.finance.yahoo.com', 'data-api.binance.vision', 'api.alternative.me', 'vnexpress.net', 'cafef.vn', 'feeds.bbci.co.uk', 'www.coindesk.com', 'dchart-api.vndirect.com.vn', 'www.cnbc.com']);
const cache = new Map();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };
const json = (res, o, code = 200) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)) };
const body = (req, max = 2e5) => new Promise((ok, bad) => { let b = ''; req.setEncoding('utf8'); req.on('data', d => { b += d; if (b.length > max) { bad(new Error('Dữ liệu gửi lên quá lớn')); req.destroy() } }); req.on('end', () => { try { const j = JSON.parse(b || '{}'); ok(j && typeof j === 'object' ? j : {}) } catch { bad(new Error('JSON không hợp lệ')) } }); req.on('error', bad) });
async function proxy(u, res) {
  try {
    const t = new URL(u.searchParams.get('url')); if (t.protocol !== 'https:' || !ALLOW.has(t.hostname)) return json(res, { err: 'host not allowed' }, 403);
    const hit = cache.get(t.href); if (hit && Date.now() - hit.t < 20000) { res.setHeader('content-type', hit.ct); return res.end(hit.body) }
    const r = await fetch(t, { headers: { 'user-agent': 'Mozilla/5.0', accept: '*/*' }, signal: AbortSignal.timeout(20000) });
    const b = Buffer.from(await r.arrayBuffer()), src = r.headers.get('content-type') || '', ct = /json/.test(src) ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8'; // không bao giờ trả về HTML của trang ngoài
    if (r.ok) { if (cache.size > 400) cache.delete(cache.keys().next().value); cache.set(t.href, { t: Date.now(), ct, body: b }) }
    res.writeHead(r.status, { 'content-type': ct }); res.end(b);
  } catch (e) { json(res, { err: String(e.message || e) }, 502) }
}
const llm = r => r.text ? { ok: true, text: r.text } : { ok: false, err: r.err, detail: r.detail };
async function handle(req, res, phone = false) { // phone: đã qua cổng ghép trong lib/lan.js
  const u = new URL(req.url, 'http://x'), p = u.pathname; res.setHeader('x-content-type-options', 'nosniff');
  if (!phone && HOST === '127.0.0.1' && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')) return json(res, { err: 'host' }, 403); // chặn trang lạ trỏ tên miền về máy này
  if (p === '/health') return res.end('ok');
  if (p === '/proxy') return proxy(u, res);
  if (p.startsWith('/api/')) {
    if (p === '/api/agent') { const { lastPayload, ...pub } = agent.state; return json(res, pub) }
    if (req.headers['x-fs'] !== '1') return json(res, { err: 'forbidden' }, 403); // trang web khác không đặt được tiêu đề này
    if (p === '/api/zalo/status' && req.method === 'GET') return json(res, zalo.status());
    if (req.method !== 'POST') return json(res, { err: 'method' }, 405);
    const j = await body(req);
    if (p === '/api/profile') { agent.setProfile(j.symbols, j.vn); return json(res, { ok: true }) }
    if (p === '/api/agent/analyze') return json(res, agent.requestLLM());
    if (p === '/api/claude') return json(res, llm(await agent.askClaude(['swan', 'power', 'portfolio', 'chat'].includes(j.kind) ? j.kind : 'chat', j)));
    if (p === '/api/assist') { const eco = macro.snapshot().items.filter(i => i.value != null).map(i => [i.n, +(i.value * i.k).toFixed(2) + ' ' + i.u, i.state]), r = await agent.askClaude('do', { ...j, eco }); return json(res, r.text ? { ok: true, ...assist.clean(r.text) } : { ok: false, err: r.err, detail: r.detail }) }
    if (p === '/api/sync') return json(res, lan.sync(j));
    if (p === '/api/phone') return phone ? json(res, { ok: false, err: 'Chỉ chỉnh được trên máy tính.' }, 403) : json(res, await lan.api(j.act));
    if (p.startsWith('/api/gil/')) return json(res, await gil.api(p.slice(9), j));
    if (p.startsWith('/api/zalo/')) { const f = { config: () => zalo.setConfig(j), link: zalo.link, test: zalo.test, portfolio: () => zalo.setPortfolio(j), disconnect: zalo.disconnect }[p.slice(10)]; const r = f ? await f() : { ok: false, err: 'unknown' }; return json(res, { ...r, status: zalo.status() }) }
    return json(res, { err: '404' }, 404);
  }
  let f; try { f = path.join(PUB, p === '/' ? 'index.html' : decodeURIComponent(p)) } catch { return json(res, { err: '400' }, 400) }
  if (!f.startsWith(PUB + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return json(res, { err: '404' }, 404);
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(res);
}
const run = (q, s, phone) => handle(q, s, phone).catch(e => { if (!s.headersSent) json(s, { ok: false, err: String(e.message || e) }, 500); else s.end() });
const srv = http.createServer((q, s) => run(q, s)); lan.init(run);
srv.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${PORT} đang được dùng. App có thể đã chạy sẵn: mở http://localhost:${PORT}` : e.message); process.exit(1) });
srv.listen(PORT, HOST, () => { console.log(`Finance-skill chạy tại http://localhost:${PORT}`); if (!process.env.NO_JOBS) { agent.start(); zalo.start(); gil.start(); lan.start() } });
