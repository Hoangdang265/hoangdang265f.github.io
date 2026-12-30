// Mở app từ điện thoại. Mặc định TẮT. Khi bật: cổng riêng, chỉ nhận mạng riêng (Wi-Fi nhà, Tailscale), phải ghép bằng mã một lần.
const http = require('http'), os = require('os'), crypto = require('crypto'), S = require('./store');
const PORT = +process.env.LAN_PORT || (+process.env.PORT || 8080) + 1, BIND = process.env.LAN_BIND || '0.0.0.0', DAYS = 90, TTL = 10 * 6e4;
const ip4 = a => String(a || '').replace(/^::ffff:/, '');
const priv = a => { const m = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(ip4(a)); if (!m) return false; const [x, y] = [+m[1], +m[2]]; return x === 10 || x === 127 || (x === 172 && y >= 16 && y < 32) || (x === 192 && y === 168) || (x === 100 && y >= 64 && y < 128) };
const sha = t => crypto.createHash('sha256').update(t).digest('hex');
let srv = null, handler = null, code = null, codeAt = 0, fails = 0, lockUntil = 0, err = '';
const newCode = () => { code = String(crypto.randomInt(0, 1e8)).padStart(8, '0'); codeAt = Date.now() };
const live = () => S.kvGet('lanS', []).filter(s => Date.now() - s.at < DAYS * 864e5);
function authed(req) { const m = /(?:^|;\s*)fs_phone=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || ''); return !!m && live().some(s => s.h === sha(m[1])) }
function pair(input, ua = '') { // trả về khóa phiên khi đúng mã; sai 5 lần thì khóa 5 phút và đổi mã
  const now = Date.now(); if (now < lockUntil) return { err: 'Nhập sai nhiều lần. Hãy chờ 5 phút rồi lấy mã mới trên máy tính.' };
  const v = String(input || '').replace(/\D/g, '');
  if (!code || now - codeAt > TTL) return { err: 'Mã đã hết hạn. Hãy lấy mã mới trên máy tính.' };
  if (v.length !== 8 || !crypto.timingSafeEqual(Buffer.from(v), Buffer.from(code))) { if (++fails >= 5) { fails = 0; lockUntil = now + 3e5; code = null } return { err: 'Mã chưa đúng.' } }
  const key = crypto.randomBytes(32).toString('hex'); fails = 0; code = null; S.kvSet('lanS', [...live(), { h: sha(key), at: now, ua: String(ua).slice(0, 160) }].slice(-10)); return { key };
}
const page = msg => `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ghép điện thoại · Finance-skill</title><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:radial-gradient(90vmax 60vmax at 10% -10%,#2b46ff55,transparent),#05070f;color:#f4f7ff;font:17px/1.5 system-ui,sans-serif}form{width:min(340px,calc(100vw - 40px));display:grid;gap:14px}h1{margin:0;font-size:26px;line-height:1.2}p{margin:0;color:#b3bfda}input{font:600 28px/1 ui-monospace,monospace;letter-spacing:.16em;text-align:center;padding:16px 8px;border-radius:14px;border:1px solid #ffffff40;background:#0006;color:#fff;width:100%;box-sizing:border-box}button{font:700 17px/1 system-ui;padding:16px;border:0;border-radius:14px;background:#4fd8ff;color:#05070f}.e{color:#ff9aa7}</style></head><body><form method="post" action="/ghep"><h1>Ghép điện thoại này</h1><p>Nhập mã 8 số đang hiện trên máy tính.</p><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="9" aria-label="Mã 8 số" autofocus required>${msg ? `<p class="e" role="alert">${msg}</p>` : ''}<button>Ghép</button></form></body></html>`;
function gate(req, res) {
  const html = (c, b, h = {}) => { res.writeHead(c, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...h }); res.end(b) };
  if (!priv(req.socket.remoteAddress) || !priv((req.headers.host || '').replace(/:\d+$/, ''))) { res.writeHead(403); return res.end() } // chỉ mạng riêng, chỉ địa chỉ số
  const p = req.url.split('?')[0];
  if (p === '/ghep' && req.method === 'POST') { let b = '', big = false; req.on('data', d => { b += d; if (b.length > 500) { big = true; req.destroy() } }); return req.on('end', () => { if (big) return; const r = pair(new URLSearchParams(b).get('code'), req.headers['user-agent']); r.key ? html(303, '', { location: '/', 'set-cookie': `fs_phone=${r.key}; Max-Age=${DAYS * 86400}; Path=/; HttpOnly; SameSite=Strict` }) : html(401, page(r.err)) }) }
  if (!authed(req)) { if (p.startsWith('/api/') || p === '/proxy') { res.writeHead(401, { 'content-type': 'application/json' }); return res.end('{"ok":false,"err":"Điện thoại chưa được ghép."}') } return html(p === '/' ? 200 : 401, page('')) }
  handler(req, res, true);
}
function open() { return new Promise(ok => { if (srv) return ok(); err = ''; const s = http.createServer(gate); s.on('error', e => { err = e.code === 'EADDRINUSE' ? `Cổng ${PORT} đang được chương trình khác dùng.` : e.message; srv = null; ok() }); s.listen(PORT, BIND, () => { srv = s; ok() }) }) }
function close() { return new Promise(ok => { if (!srv) return ok(); const s = srv; srv = null; s.close(() => ok()); s.closeAllConnections() }) }
const urls = () => Object.entries(os.networkInterfaces()).flatMap(([n, l]) => l.filter(a => a.family === 'IPv4' && !a.internal && priv(a.address)).map(a => ({ url: `http://${a.address}:${PORT}`, vpn: /^100\./.test(a.address), n }))).sort((a, b) => a.vpn - b.vpn);
async function api(act) {
  if (act === 'on') { await open(); if (srv) S.kvSet('lan', true); newCode(); lockUntil = 0; fails = 0 }
  if (act === 'off') { await close(); S.kvSet('lan', false); code = null }
  if (act === 'code') { newCode(); lockUntil = 0; fails = 0 }
  if (act === 'forget') S.kvSet('lanS', []);
  return { ok: !err, err, on: !!srv, urls: srv ? urls() : [], code: srv && code && Date.now() - codeAt < TTL ? code : null, left: code ? Math.max(0, Math.round((TTL - Date.now() + codeAt) / 6e4)) : 0, phones: live().map(s => ({ at: s.at, ua: s.ua })) };
}
function init(h) { handler = h } function start() { if (S.kvGet('lan', false)) open() }
/* Đồng bộ dữ liệu giữa máy tính và điện thoại. base là phiên bản mà thiết bị đang có; lệch thì trả bản mới để thiết bị tự gộp, không ghi đè. */
function sync(j) { const cur = S.kvGet('sync', null); if (!j.data) return { ok: true, state: cur }; if ((cur ? cur.at : 0) !== (+j.base || 0)) return { ok: false, conflict: true, state: cur }; const at = Math.max(Date.now(), (cur ? cur.at : 0) + 1), d = {}; for (const k of ['port', 'wl', 'custom', 'fi', 'scen', 'pal']) if (j.data[k] !== undefined) d[k] = j.data[k]; S.kvSet('sync', { at, data: d }); return { ok: true, at } }
module.exports = { init, start, api, sync, pair, priv, authed, close };
