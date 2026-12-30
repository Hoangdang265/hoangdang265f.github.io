// Bot Zalo (Zalo Bot Platform chính thức). Chạy ngay trong server.js, không cần cài thêm gói.
// - Token và mã chat lưu ở thư mục riêng của bạn (~/.finance-skill/zalo.json), KHÔNG nằm trong thư mục app, KHÔNG gửi cho bên nào ngoài Zalo.
// - Chỉ gọi https://bot-api.zaloplatforms.com (API chính thức). Không đăng nhập tài khoản Zalo cá nhân.
// - Gói Basic miễn phí: 3.000 tin/tháng. App tự giới hạn ở mức thấp hơn nhiều.
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm');
const agent = require('./agent'), store = require('./store'), notice = require('./notice');
const BASE = process.env.ZALO_API_BASE || 'https://bot-api.zaloplatforms.com';
const DIR = process.env.FS_HOME || path.join(os.homedir(), '.finance-skill'), FILE = path.join(DIR, 'zalo.json');
const MONTH_CAP = 2400; // chừa dư so với hạn mức 3.000 tin/tháng của gói Basic
const DEF = { token: '', chatId: '', enabled: true, digest: true, digestTime: '07:30', alerts: true, alertMax: 4, quietStart: 22, quietEnd: 7,
  lesson: true, holdings: 0, lastDigest: '', month: '', count: 0, alertSeen: {}, alertDay: '', alertToday: 0, pfVerd: {}, pending: [], lastErr: '', lastSend: 0, pf: null, pfV: 0 };
const PFV = 2; // 2: nhãn là mô tả trạng thái giá, không còn là lời khuyên
let cfg = { ...DEF };
try { cfg = { ...DEF, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) } } catch {}
if (cfg.pfV !== PFV) Object.assign(cfg, { pf: null, pfVerd: {}, pending: [], pfV: PFV }); // bỏ nhãn cũ để không báo nhầm là vừa đổi
function save() { try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(cfg, null, 1), { mode: 0o600 }) } catch (e) { cfg.lastErr = 'Không lưu được cấu hình: ' + e.message } }

function status() {
  const t = cfg.token;
  return { hasToken: !!t, tokenHint: t ? '••••' + t.slice(-4) : '', linked: !!cfg.chatId, enabled: cfg.enabled, digest: cfg.digest, digestTime: cfg.digestTime, alerts: cfg.alerts, alertMax: cfg.alertMax,
    quietStart: cfg.quietStart, quietEnd: cfg.quietEnd, lesson: cfg.lesson, holdings: cfg.holdings, lastDigest: cfg.lastDigest, month: cfg.month, count: cfg.count, cap: MONTH_CAP, lastErr: cfg.lastErr, lastSend: cfg.lastSend };
}
function setConfig(p) {
  if (typeof p.token === 'string' && p.token.trim()) { const t = p.token.trim().replace(/^bot/i, ''); if (!/^[\w:.\-]{10,200}$/.test(t)) return { ok: false, err: 'Token trông chưa đúng (chỉ gồm chữ, số, dấu : . -). Hãy dán lại đúng đoạn token.' }; if (t !== cfg.token) { cfg.token = t; cfg.chatId = '' } }
  const b = (k) => { if (typeof p[k] === 'boolean') cfg[k] = p[k] }, n = (k, lo, hi) => { if (p[k] != null && Number.isFinite(+p[k])) cfg[k] = Math.min(hi, Math.max(lo, Math.round(+p[k]))) };
  b('enabled'); b('digest'); b('alerts'); b('lesson'); n('alertMax', 0, 8); n('quietStart', 0, 23); n('quietEnd', 0, 23); n('holdings', 0, 2);
  if (typeof p.digestTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.digestTime)) cfg.digestTime = p.digestTime;
  if (cfg.holdings === 0) { cfg.pf = null; cfg.pfVerd = {}; cfg.pending = [] }
  save(); return { ok: true };
}
function disconnect() { cfg = { ...DEF, pfV: PFV }; save(); return { ok: true } }

async function api(method, body, ms = 35000) {
  if (!cfg.token) throw new Error('Chưa có token.');
  const r = await fetch(`${BASE}/bot${cfg.token}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(ms) });
  let j = null; try { j = await r.json() } catch {}
  if (!r.ok || !j || j.ok === false) { const d = (j && (j.description || j.message)) || ('HTTP ' + r.status); const e = new Error(r.status === 429 ? 'Đã hết hạn mức tin nhắn của Zalo (429).' : r.status === 401 || r.status === 403 ? 'Token bị từ chối. Hãy kiểm tra lại token.' : 'Zalo báo lỗi: ' + d); e.status = r.status; throw e }
  return j;
}
function monthKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') }
async function send(text, opt = {}) {
  if (!cfg.chatId) throw new Error('Chưa liên kết với tài khoản Zalo của bạn. Hãy nhắn bot một câu rồi bấm "Lấy mã chat".');
  if (cfg.month !== monthKey()) { cfg.month = monthKey(); cfg.count = 0 }
  if (cfg.count >= MONTH_CAP && !opt.force) throw new Error('Đã gần chạm hạn mức tin nhắn miễn phí của tháng, app tạm dừng gửi để tránh bị chặn.');
  await api('sendMessage', { chat_id: cfg.chatId, text: String(text).slice(0, 1900) });
  cfg.count++; cfg.lastSend = Date.now(); cfg.lastErr = ''; save();
}
function findChat(o) { // tìm chat.id trong phản hồi getUpdates (cấu trúc có thể là object hoặc mảng)
  if (!o || typeof o !== 'object') return null;
  if (o.message && o.message.chat && o.message.chat.id) return String(o.message.chat.id);
  for (const v of (Array.isArray(o) ? o : Object.values(o))) { const r = findChat(v); if (r) return r }
  return null;
}
async function link() {
  if (!cfg.token) return { ok: false, err: 'Hãy lưu token trước.' };
  try { const j = await api('getUpdates', { timeout: 20 }, 40000); const id = findChat(j.result);
    if (!id) return { ok: false, err: 'Chưa thấy tin nhắn nào gửi cho bot. Hãy mở Zalo, nhắn "Xin chào" cho bot của bạn rồi bấm lại.' };
    cfg.chatId = id; cfg.lastErr = ''; save(); return { ok: true } }
  catch (e) { return { ok: false, err: e.name === 'TimeoutError' ? 'Chưa nhận được tin nhắn nào. Hãy nhắn bot một câu trong Zalo rồi bấm lại.' : e.message } }
}
async function test() {
  try { await send('✅ Finance-skill: kết nối Zalo thành công. Từ giờ bot sẽ gửi bản tin và cảnh báo theo cài đặt của bạn.', { force: true }); return { ok: true } }
  catch (e) { cfg.lastErr = e.message; save(); return { ok: false, err: e.message } }
}

// Bài học mỗi ngày: lấy từ dữ liệu tab Thiên nga đen
let LESSONS = null;
function lessons() {
  if (LESSONS) return LESSONS;
  try { const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'data', 'blackswan.js'), 'utf8') + ';this.SWAN=SWAN', ctx); LESSONS = ctx.SWAN.entries.filter(e => e.lesson).map(e => ({ t: e.title, y: e.year, s: ctx.SWAN.statusLabel[e.status], l: e.lesson })) } catch { LESSONS = [] }
  return LESSONS;
}
const dayNo = (d = new Date()) => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
const pad = n => String(n).padStart(2, '0'), today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
const pc = v => (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%';
function inQuiet(h = new Date().getHours()) { const a = cfg.quietStart, b = cfg.quietEnd; if (a === b) return false; return a > b ? (h >= a || h < b) : (h >= a && h < b) }
function wlIds() { return (agent.state.profile || []).map(s => String(s).split(' ')[0]) }

function buildDigest(late) {
  const S = agent.state, d = new Date(), L = [];
  L.push(`📊 Bản tin ${pad(d.getDate())}/${pad(d.getMonth() + 1)}${late ? ' (gửi muộn vì máy vừa bật)' : ''}`);
  if (S.regime) L.push('Thị trường: ' + (S.regime.label || ''));
  const ids = wlIds(), as = (S.assets || []).filter(a => ids.includes(a.id)).sort((a, b) => Math.abs(b.d1) - Math.abs(a.d1)).slice(0, 5);
  if (as.length) L.push('Mã bạn theo dõi: ' + as.map(a => `${a.n} ${pc(a.d1)}`).join(', '));
  const nar = (S.narrative || [])[0]; if (nar) L.push(nar.length > 240 ? nar.slice(0, 237) + '...' : nar);
  if (cfg.holdings >= 1 && cfg.pf && cfg.pf.items && cfg.pf.items.length) {
    L.push('Danh mục (số liệu cập nhật lần mở app gần nhất' + (cfg.pf.at ? ' ' + new Date(cfg.pf.at).toLocaleString('vi-VN') : '') + '):');
    cfg.pf.items.slice(0, 8).forEach(i => L.push(`- ${i.name}: ${i.tag}${cfg.holdings >= 2 && i.pl != null ? ' (' + pc(i.pl) + ' so với giá mua)' : ''}`));
    if (cfg.holdings >= 2 && cfg.pf.total != null) L.push('Tổng lãi/lỗ theo giá mua: ' + pc(cfg.pf.total));
  }
  if (cfg.pending.length) { L.push('Trạng thái giá đã đổi trong đêm: ' + cfg.pending.join('; ')); cfg.pending = [] }
  if (cfg.lesson) { const ls = lessons(); if (ls.length) { const x = ls[dayNo() % ls.length]; L.push(`💡 Bài học hôm nay: ${x.t}${x.y ? ' (' + x.y + ')' : ''} · ${x.s}\n${x.l}`) } }
  L.push('Chỉ để tham khảo, không phải khuyến nghị đầu tư cá nhân. Xem chi tiết trên app khi rảnh.');
  return L.join('\n');
}

async function tick() {
  if (!cfg.enabled || !cfg.token || !cfg.chatId) return;
  const now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), day = today();
  try {
    if (cfg.digest && cfg.lastDigest !== day && hm >= cfg.digestTime && !inQuiet() && agent.state.updated) {
      const [h, m] = cfg.digestTime.split(':').map(Number), late = (now.getHours() * 60 + now.getMinutes()) - (h * 60 + m) > 45;
      cfg.lastDigest = day; save(); await send(buildDigest(late)); return;
    }
    if (cfg.alerts && cfg.alertMax > 0 && !inQuiet()) {
      if (cfg.alertDay !== day) { cfg.alertDay = day; cfg.alertToday = 0; cfg.alertSeen = {} }
      const ids = wlIds(), big = (agent.state.alerts || []).filter(a => a.sev >= 3 && (!ids.length || ids.includes(a.id)) && !cfg.alertSeen[a.id]);
      if (big.length && cfg.alertToday < cfg.alertMax) {
        const a = big[0]; cfg.alertSeen[a.id] = 1; cfg.alertToday++; save(); await send('⚠️ Biến động lớn: ' + a.t + '\nChỉ để tham khảo, hãy xem trên app trước khi quyết định.');
      } else if (cfg.alertToday < cfg.alertMax) { // cảnh báo GIL mức nghiêm trọng
        const nt = notice.unsent(), g = store.unsent(3, 48)[0];
        if (nt) { notice.markSent(nt.key); cfg.alertToday++; save(); await send(notice.text(nt)) }
        else if (g) { store.markSent(g.key); cfg.alertToday++; save(); await send('🛰 GIL: ' + g.title + (g.detail ? '\n' + g.detail : '') + '\nNguồn: ' + g.src + (g.url ? '\n' + g.url : '') + '\nChỉ để tham khảo.') }
      }
    }
  } catch (e) { cfg.lastErr = e.message; save() }
}

// Trình duyệt gửi bản tóm tắt danh mục (chỉ khi người dùng bật công tắc). Không bao giờ nhận số lượng hay giá trị tiền.
async function setPortfolio(p) {
  if (cfg.holdings < 1) return { ok: true, ignored: true };
  const items = (Array.isArray(p.items) ? p.items : []).slice(0, 20).map(i => ({ id: String(i.id || '').slice(0, 12), name: String(i.name || '').slice(0, 40), tag: String(i.tag || '').slice(0, 60), pl: i.pl == null || !Number.isFinite(+i.pl) ? null : +i.pl }));
  const prev = cfg.pfVerd || {}, ch = [];
  items.forEach(i => { if (prev[i.id] && prev[i.id] !== i.tag) ch.push(`${i.name}: ${prev[i.id]} → ${i.tag}`) });
  cfg.pfVerd = Object.fromEntries(items.map(i => [i.id, i.tag]));
  cfg.pf = { items, total: Number.isFinite(+p.total) && p.total != null ? +p.total : null, at: Date.now() };
  if (ch.length) { if (cfg.alerts && cfg.enabled && cfg.chatId && !inQuiet()) { try { await send('🔔 Trạng thái giá của mã trong danh mục đã đổi:\n' + ch.join('\n') + '\nChỉ để tham khảo.') } catch (e) { cfg.lastErr = e.message } } else cfg.pending.push(...ch) }
  save(); return { ok: true };
}
function start() { setInterval(tick, 60000); setTimeout(tick, 20000) }
module.exports = { start, status, setConfig, disconnect, link, test, setPortfolio, _buildDigest: buildDigest, _tick: tick, _cfg: () => cfg };
