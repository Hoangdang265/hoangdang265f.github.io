# Finance-skill

Dashboard thị trường tiếng Việt cho nhà đầu tư dài hạn, có thêm hệ thống giám sát vĩ mô GIL Intelligence và công cụ điều tra doanh nghiệp Stock Detective. Chạy trên máy bạn, không cần cài gói nào.

## Chạy
Cần Node.js **22.13 trở lên** (dùng SQLite có sẵn trong Node). Bấm đúp `start.bat`, hoặc:

    node server.js

rồi mở http://localhost:8080. Muốn tự chạy khi bật máy: `cai-tu-khoi-dong.bat`; gỡ: `go-tu-khoi-dong.bat`. Không mở thẳng tệp HTML, vì các màn hình mới cần máy chủ.

## Màn hình mới
| Màn hình | Làm gì |
|---|---|
| Trung tâm thông báo | Báo khi có biến động hiếm và lan rộng: vì sao, ảnh hưởng tới đâu, việc nên làm hôm nay và trong tuần. Có sổ tay cho 21 tình huống |
| Trung tâm vĩ mô | Chín nhóm chỉ số, so từng chỉ số với lịch sử của nó; cảnh báo 30 ngày; ô nhập số không có nguồn tự động |
| Hệ quả bậc 2 và 3 | Đi từng bước cho người mới: vì sao, quá khứ có đúng vậy không, khi nào không đúng. Sáu cú sốc, mỗi mắt xích được kiểm bằng dữ liệu 10 năm và có điều kiện làm nó đứt, kèm kịch bản ngược |
| Black Swan Monitor | Danh mục của bạn gãy ở đâu nếu cú sốc cũ lặp lại: tập trung, đòn bẩy, tiền mặt, thanh khoản, cùng giảm |
| Stock Detective | Nhập mã Việt Nam: dấu hiệu trong báo cáo nhiều năm, kế hoạch so với thực hiện, kiểm toán, cổ đông, giao dịch nội bộ |

## Đọc kết quả cho đúng
- "Căng" là chỉ số ở 5% cực đoan nhất của tối đa 5 năm lịch sử. Đó là mô tả, không phải dự báo.
- "Dữ liệu ủng hộ" là hai chỉ số từng đi cùng nhau. Không chứng minh cái này gây ra cái kia.
- Dấu hiệu của Stock Detective là câu hỏi để điều tra tiếp, không phải kết luận gian lận.
- Black Swan Monitor không đưa xác suất, vì không ai có số liệu đáng tin cho xác suất đó.

## Chấm điểm khoảng giá
Màn AI Agent (mở từ Tra cứu) ghi dự báo đầu tiên của mỗi phiên cho từng mã và kỳ hạn, không sửa về sau, rồi tự chấm khi đến hạn. App phải đang chạy thì dự báo của ngày đó mới được ghi.
- App chỉ đưa **khoảng giá**, không đoán hướng. Phần đoán hướng đã bỏ ngày 26/12/2026: chấm thử 71,371 dự báo (2017 đến 2026) cho thấy không hơn tung đồng xu.
- Khoảng giá chuẩn phải chứa khoảng 68% kết quả, lệch tối đa 5 điểm.
- Chỉ kết luận khi có ít nhất 12 đợt không chồng lấn: khoảng 3 tháng với dự báo 1 tuần, 1 năm với 1 tháng, 3 năm với 3 tháng.

**Chấm thử trên quá khứ** (cùng màn) chạy đúng quy tắc hiện tại trên giá khoảng 10 năm, mỗi ngày chỉ thấy giá đến ngày đó. Kết quả lưu riêng, không trộn vào điểm thật.

## Trạng thái giá, không phải lời khuyên
App chỉ mô tả xu hướng và rủi ro ("Xu hướng lên, còn xa đỉnh", "Tăng nóng, xa trung bình"…). Lời khuyên mua, giữ đã bỏ ngày 26/12/2026, vì thử trên giá tối đa 20 năm của 47 mã không thấy chúng có ích. Cảnh báo tập trung vẫn giữ: hiện khi một mã chiếm trên 35% danh mục.

Tab Danh mục có phần "Trạng thái có báo trước giá không?" để chạy lại phép thử này với các trạng thái hiện tại.

## Trung tâm thông báo
- Số liệu: báo khi mức đổi 1 hoặc 4 tuần thuộc 1% mạnh nhất từng có, hoặc gấp 1.5 lần ngưỡng trong `RULES` (`lib/notice.js`). Thử trên giá từ giữa 2019: khoảng 12 lần mỗi năm.
- Tin tức: từ 5 tin ở 3 nguồn trong 48 giờ. Chỉ lên mức khẩn khi số liệu cũng biến động. Phần này chưa thử được trên quá khứ.
- App chỉ kiểm tra khi máy chủ đang chạy, mỗi 15 phút. Mức khẩn cũng được gửi qua Zalo nếu bạn đã bật.
- Hướng xử lý là việc kiểm tra và chuẩn bị, không phải lời khuyên mua bán. Sửa nội dung ở `lib/playbook.js`; sửa lời giải thích ở `lib/explain.js`.

## Nguồn dữ liệu (miễn phí, không cần khóa)
VNDIRECT (giá, báo cáo tài chính, kế hoạch), CafeF (giao dịch nội bộ, tin), FRED, World Bank, Yahoo Finance, Binance, alternative.me, RSS VnExpress, Thanh Niên, BBC, CNBC, CoinDesk.

**Phải nhập tay, bắt buộc ghi nguồn:** M2, OMO, lãi suất liên ngân hàng, lãi suất tái cấp vốn và các số khác của Ngân hàng Nhà nước (trang này chặn truy cập tự động, app không vượt chặn). **Không có nguồn miễn phí:** bảng cân đối của PBoC, app dùng dự trữ ngoại hối Trung Quốc thay thế và ghi rõ. **Chưa tự đọc:** thuyết minh báo cáo tài chính, số tiền giao dịch bên liên quan, biên bản đại hội cổ đông.

## Riêng tư
- Danh mục lưu trong trình duyệt và cơ sở dữ liệu trên máy này. Cơ sở dữ liệu ở `%USERPROFILE%\.finance-skill\finance.db` (đổi bằng biến `FS_HOME`).
- Mã bạn theo dõi được gửi tới VNDIRECT, CafeF, Yahoo, Binance để lấy số. Số lượng và giá mua chỉ rời máy khi bạn bấm phân tích bằng Claude hoặc bật Zalo.
- Máy chủ chỉ nghe trên máy này (`127.0.0.1`).

## AI theo dõi
Khung đầu trang Hôm nay: việc nên làm hôm nay và nên chuẩn bị trước. Số liệu soát mỗi 3 phút; Claude chỉ viết lại khi tình hình đổi (cách nhau ít nhất 60 phút, đổi bằng `PLAN_MINUTES`) hoặc khi bản cũ quá 6 giờ. Chỉ gồm việc kiểm tra và chuẩn bị, không có lệnh mua bán. Claude nhận mã theo dõi, không nhận số lượng hay giá vốn. Mã nằm ở `lib/plan.js`, `public/plan.js`.

## Bản cho điện thoại qua GitHub (đang thử, chưa đưa lên mạng)
GitHub chạy `cloud/build.js` theo lịch: lấy số liệu, nhờ Claude viết, khóa tất cả bằng tài khoản và mật khẩu (PBKDF2 600.000 vòng, AES-256-GCM), rồi đăng trang tĩnh. Điện thoại mở khóa ngay trên máy; mật khẩu không gửi đi đâu. Danh mục nhập trên điện thoại chỉ nằm ở điện thoại đó.
- Chạy thử trên máy này: bấm đúp `thu-ban-dien-thoai.bat`, rồi mở http://localhost:18517. Thêm `--giu` để dùng lại dữ liệu đã gom.
- Trên GitHub cần đặt Secrets: `FS_USER`, `FS_PASS`, tùy chọn `FS_WATCH` (danh sách mã) và `CLAUDE_CODE_OAUTH_TOKEN` (lấy bằng `claude setup-token`). Lịch nằm ở `.github/workflows/cap-nhat.yml`.
- Không có trên bản này: chat với Claude, Zalo, đồng bộ với máy tính, nhập số vĩ mô bằng tay.

## Claude
Các nút phân tích gọi Claude Code trên máy, cần mở terminal chạy `claude` và đăng nhập một lần. Không đăng nhập thì mọi phần khác vẫn chạy. Tắt hẳn: đặt `AGENT_NO_LLM=1`. App luôn gọi thẳng gói Claude của bạn (đăng nhập claude.ai), bỏ qua địa chỉ trung gian đặt trong `~/.claude/settings.json`.

## Các màn hình
Menu chỉ có ba mục:
- **Hôm nay**: mọi điều cần biết trong một trang. Phần "Cần để ý" gộp thông báo lớn, rủi ro danh mục, cú sốc vĩ mô và tín hiệu giá, xếp theo mức quan trọng. Bên dưới là danh mục, thị trường theo dõi, nền kinh tế và tin đáng đọc.
- **Danh mục**: nhập và xem kỹ tài sản.
- **Tra cứu**: lối vào các màn chi tiết và cài đặt.

## Trợ lý
Biểu tượng ngôi sao ở góc dưới bên phải. Lệnh quen thuộc chạy ngay, không cần Claude: dựng tình huống, ghi sổ, theo dõi mã, canh giá, mở màn hình (nhắn "giúp" để xem). Yêu cầu khác được chuyển cho Claude Code trên máy, cần chạy `claude auth login` một lần. Claude chỉ đề xuất việc trong danh sách cho phép ở `lib/assist.js`; đổi danh mục luôn cần bấm xác nhận. Canh giá chỉ báo khi app đang mở.

## Mở trên điện thoại
Tra cứu, mục Cài đặt, "Mở app trên điện thoại". Mặc định tắt. Khi bật, app mở thêm cổng 8081 (đổi bằng `LAN_PORT`), chỉ nhận mạng riêng và phải nhập mã một lần. Danh mục, mã theo dõi, tình huống và canh giá được đồng bộ qua cơ sở dữ liệu trên máy tính.

## Cấu trúc
    server.js            máy chủ, proxy, API
    public/              giao diện: app.js (màn hình cũ), gil.js, detective.js, data/ (nội dung biên soạn)
    public/theme.css     lớp giao diện kính: màu, khung, hiệu ứng (nạp sau cùng)
    public/today.js      trang Hôm nay (hàm `attention` xếp hạng điều cần để ý) và trang Tra cứu
    public/assist.js     khung trợ lý, tình huống, canh giá, đồng bộ      public/command.js  hiểu lệnh tiếng Việt
    lib/assist.js        lời nhắc cho Claude và bộ lọc việc được phép     lib/lan.js         cổng cho điện thoại, ghép mã, đồng bộ
    public/ui.js         biểu tượng, menu, tìm nhanh Ctrl+K, công tắc hiệu ứng
    lib/macro.js         danh mục chỉ số        lib/causal.js     chuỗi hệ quả
    lib/notice.js        Trung tâm thông báo    lib/playbook.js   sổ tay xử lý
    lib/explain.js       lời giải thích cho người mới
    lib/alerts.js        cảnh báo               lib/fragility.js  Black Swan Monitor
    lib/detective.js     Stock Detective        lib/stats.js      thống kê
    lib/agent.js         AI Agent               lib/zalo.js       Zalo
    lib/forecast.js      sổ dự báo, chấm điểm
    lib/backtest.js      chấm thử khoảng giá       lib/advice.js     thử trạng thái trên giá cũ
    public/rules.js      quy tắc mô tả trạng thái, dùng chung cho giao diện và phép thử
    test/                npm test
    _ban-goc-2026-12-26/ bản gốc trước khi dựng lại

Thêm mã giá: mảng `A` trong `public/app.js`. Thêm chỉ số: mảng `I` trong `lib/macro.js`. Thêm mắt xích: mảng `E` trong `lib/causal.js`.

Không phải lời khuyên đầu tư.

## Góc đọc
Mục **Đọc** có 20 bài học ngắn (`public/data/lessons.js`) và 34 câu chuyện có thật (`public/data/tales.js`, `public/data/stories.js`). Mỗi ngày trang chính chọn một câu chuyện và một bài học chưa đọc. Tiến độ đọc chỉ lưu trên từng máy. Muốn thêm bài: thêm một mục vào hai tệp dữ liệu đầu, ghi nguồn, rồi chạy `npm test`.
