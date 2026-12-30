/* Khóa và mở gói dữ liệu bằng tài khoản + mật khẩu. Định dạng: "FSK1" | muối 16 byte | iv 12 byte | bản mã AES-256-GCM (kèm thẻ 16 byte) của dữ liệu đã nén gzip.
   Muối giữ nguyên giữa các lần chạy để điện thoại nhớ được khóa; iv luôn mới. Trình duyệt mở bằng đúng thuật toán này trong cloud/login.js. */
const C = require('crypto'), Z = require('zlib');
const MAGIC = Buffer.from('FSK1'), ROUNDS = 600000, MINPASS = 14;
const phrase = (user, pass) => String(user).normalize('NFC').trim().toLowerCase() + '\n' + String(pass).normalize('NFC');
const derive = (user, pass, salt) => C.pbkdf2Sync(phrase(user, pass), salt, ROUNDS, 32, 'sha256');
function seal(data, key, salt) { const iv = C.randomBytes(12), c = C.createCipheriv('aes-256-gcm', key, iv), body = Buffer.concat([c.update(Z.gzipSync(data, { level: 9 })), c.final()]); return Buffer.concat([MAGIC, salt, iv, body, c.getAuthTag()]) }
const saltOf = b => b && b.length > 48 && b.subarray(0, 4).equals(MAGIC) ? Buffer.from(b.subarray(4, 20)) : null;
function open(b, key) { if (!saltOf(b)) throw new Error('Gói dữ liệu hỏng'); const d = C.createDecipheriv('aes-256-gcm', key, b.subarray(20, 32)); d.setAuthTag(b.subarray(-16)); return Z.gunzipSync(Buffer.concat([d.update(b.subarray(32, -16)), d.final()])) }
// Trang công khai nên ai cũng tải được gói về và dò mật khẩu ngoại tuyến: chặn mật khẩu yếu ngay từ đầu
function weak(user, pass) {
  if (!String(user || '').trim()) return 'Chưa đặt tên tài khoản.'; const p = String(pass || '');
  if (p.length < MINPASS) return `Mật khẩu cần ít nhất ${MINPASS} ký tự. Dễ nhớ nhất là ghép 4 từ không liên quan.`;
  if (new Set(p).size < 6 || /^\d+$/.test(p) || p.toLowerCase().includes(String(user).trim().toLowerCase())) return 'Mật khẩu dễ đoán: đừng chỉ dùng số, lặp ký tự hay chứa tên tài khoản.'; return '';
}
module.exports = { seal, open, derive, saltOf, weak, ROUNDS, MINPASS, newSalt: () => C.randomBytes(16) };
