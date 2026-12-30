/* Chạy thử bản GitHub ngay trên máy này, không đưa gì lên mạng: node cloud/thu.js  (thêm --giu để dùng lại dữ liệu đã gom) */
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), K = require('./seal');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, '_site'), PORT = +process.env.PORT || 18517, TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const ask = (q, hide) => new Promise(ok => { const rl = require('readline').createInterface({ input: process.stdin, output: process.stdout, terminal: true }); if (hide) rl._writeToOutput = s => { if (s.includes(q)) process.stdout.write(s.includes('\n') ? '\n' : q) }; rl.question(q, a => { rl.close(); if (hide) process.stdout.write('\n'); ok(a) }) });
// Danh sách theo dõi lấy từ app trên máy này (chỉ đọc, chỉ mã; không lấy số lượng hay giá mua)
function myList() { try { const { DatabaseSync } = require('node:sqlite'), d = new DatabaseSync(path.join(require('os').homedir(), '.finance-skill', 'finance.db'), { readOnly: true }), r = d.prepare("SELECT v FROM kv WHERE k='sync'").get(); d.close(); const x = JSON.parse(r.v).data; return JSON.stringify({ wl: x.wl, custom: x.custom }) } catch { return '' } }
(async () => {
  if (process.argv.includes('--ma')) { // chép danh sách mã vào bộ nhớ tạm để dán vào Secret FS_WATCH; viết chữ có dấu dạng \\u để không hỏng khi dán
    const l = myList(); if (!l) { console.log('Chưa có danh sách riêng, bỏ qua FS_WATCH cũng được.'); return } const t = l.replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
    if (process.argv.includes('--in')) return console.log(t); const r = spawnSync('clip', { input: t, shell: true }); console.log(r.status ? t : `Đã chép ${JSON.parse(t).wl.length} mã. Dán (Ctrl+V) vào ô Secret của FS_WATCH.`); return
  }
  if (!process.argv.includes('--giu')) {
    let u = process.env.FS_USER, p = process.env.FS_PASS;
    if (!u || !p) { console.log('Đặt tài khoản và mật khẩu để thử. Mật khẩu không hiện khi gõ và không được lưu.'); for (; ;) { u = await ask('Tài khoản: '); p = await ask('Mật khẩu: ', true); const w = K.weak(u, p); if (w) { console.log(w); continue } if (await ask('Gõ lại mật khẩu: ', true) === p) break; console.log('Hai lần gõ khác nhau.') } }
    console.log('Đang gom số liệu, mất vài phút…'); const r = spawnSync(process.execPath, [path.join(__dirname, 'build.js')], { stdio: 'inherit', env: { ...process.env, FS_USER: u, FS_PASS: p, FS_LOCAL_CLAUDE: '1', FS_WATCH: process.env.FS_WATCH || myList() } }); if (r.status) process.exit(r.status);
  }
  if (!fs.existsSync(path.join(OUT, 'data.enc'))) { console.log('Chưa có dữ liệu. Chạy lại không kèm --giu.'); process.exit(1) }
  http.createServer((q, s) => { let f; try { f = path.join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname)) } catch { s.writeHead(400); return s.end() } if (f.endsWith(path.sep)) f = path.join(f, 'index.html'); if (!f.startsWith(OUT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { s.writeHead(404); return s.end() }
    const t = fs.statSync(f); s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', etag: `"${t.size}-${Math.round(t.mtimeMs)}"`, 'cache-control': 'no-cache' }); q.method === 'HEAD' ? s.end() : fs.createReadStream(f).pipe(s) })
    .on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${PORT} đang bận.` : e.message); process.exit(1) }).listen(PORT, '127.0.0.1', () => console.log(`Mở http://localhost:${PORT} để thử. Nhấn Ctrl+C để dừng.`));
})();
