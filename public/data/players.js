// Dữ liệu tab "Động thái các thế lực". Nghiên cứu ngày 23/12/2026.
// Quy tắc: "facts" chỉ gồm điều có nguồn công khai; "infer" là suy luận của Claude, ghi rõ là suy luận.
// Xác suất là ước lượng chủ quan của Claude, KHÔNG phải số liệu thị trường.
// Muốn cập nhật: sửa asof và các mục bên dưới (agent cũng tự đọc tin mới và hiển thị ở đầu tab).
const POWER = {
  asof: '2026-12-23',
  asofLabel: '23/12/2026',
  intro: 'Các ngân hàng trung ương, chính phủ và quỹ lớn công bố phần lớn quyết định của họ công khai: lịch họp, biên bản, nghị quyết. Vì vậy tab này tách rõ ba tầng: (1) việc đã xảy ra, có ngày và nguồn; (2) mục tiêu họ tự nêu và động cơ có thể suy ra; (3) kịch bản có thể xảy ra tiếp. Tab không khẳng định ý đồ ẩn hay thao túng của bất kỳ cá nhân hay tổ chức nào, vì chưa có nguồn nào xác lập điều đó.',
  players: [
    { id: 'fed', name: 'Cục Dự trữ Liên bang Mỹ (Fed)', color: '#6C8CFF', icon: '$',
      headline: 'Đang siết chặt trở lại: tăng lãi suất kỳ họp 9/12/2026.',
      facts: [
        ['9/12/2026', 'Fed tăng lãi suất 25 điểm cơ bản lên biên độ 4,00% đến 4,25%, biểu quyết 12 phiếu thuận, 0 chống. Chủ tịch hiện nay là Kevin Warsh.', 'Yahoo Finance (bản tường thuật kỳ họp 9/12/2026); Advisor Perspectives, "Fed\'s Interest Rate Decision: December 9, 2026"'],
        ['9/12/2026', 'Biểu đồ chấm (dot plot): lãi suất trung vị cuối 2027 là 4,6%; lãi suất trung lập dài hạn trung vị tăng lên 3,4%. Thị trường định giá khoảng hai lần tăng 25 điểm cơ bản trong 2027.', 'Advisor Perspectives (bản đã dẫn)'],
        ['11/2026', 'CPI toàn phần tháng 11 tăng 3,7% so với cùng kỳ, CPI lõi 2,9%. Dự báo lạm phát lõi 2027 của Fed nâng lên 2,7% từ 2,5%.', 'Yahoo Finance (một nguồn; nên đối chiếu thêm với số liệu BLS)'],
        ['Lịch tới', 'Kỳ họp FOMC kế tiếp 26 đến 27/1/2027; dot plot kế tiếp 17/3/2027. Ông Warsh nói dự kiến có thay đổi trong cách truyền thông của Fed trong 2027.', 'Advisor Perspectives; Yahoo Finance']
      ],
      note: 'Lưu ý nguồn: hai bài tường thuật không thống nhất về số lần Fed đã tăng trong năm 2026, nên app không ghi số lần. Các mốc 9/12, mức lãi suất, tỷ lệ biểu quyết và dot plot thì khớp nhau.',
      aims: 'Mục tiêu Fed tự nêu: đưa lạm phát về 2% (trích thông cáo kỳ họp).',
      infer: 'Suy luận: với lạm phát lõi vẫn 2,9% và dự báo 2027 chỉ giảm nhẹ, Fed có động cơ tránh nới lỏng sớm để không mất uy tín chống lạm phát; áp lực chính trị từ Nhà Trắng (có nhắc trong họp báo) là biến số khó lường.',
      scenarios: [
        ['Tăng thêm khoảng hai lần trong 2027 như dot plot', 45, 'Lạm phát lõi vẫn trên 2,7%, việc làm ổn định', 'CPI lõi giảm nhanh về dưới 2,5%'],
        ['Dừng ở mức hiện tại hoặc tăng thêm một lần rồi tạm nghỉ', 40, 'Lạm phát hạ nhiệt từng tháng, tăng trưởng chậm lại', 'CPI lõi tăng tốc trở lại'],
        ['Quay đầu nới lỏng vì kinh tế hoặc thị trường tài chính suy yếu mạnh', 15, 'Thất nghiệp tăng nhanh, tín dụng căng thẳng', 'Việc làm vẫn khỏe']
      ],
      impact: 'Lãi suất Mỹ cao lâu hơn thường hỗ trợ USD, gây áp lực lên coin, vàng và cổ phiếu tăng trưởng định giá cao, và làm USD/VND chịu thêm sức ép. Rủi ro lớn nhất là khoản đầu tư bằng tiền vay và doanh nghiệp nợ nhiều, dòng tiền yếu.' },
    { id: 'us', name: 'Chính phủ Mỹ (Nhà Trắng, thương mại và công nghệ)', color: '#FB923C', icon: 'US',
      headline: 'Gia hạn thỏa thuận đình chiến thương mại với Trung Quốc, đồng thời giữ kiểm soát công nghệ chip.',
      facts: [
        ['10/12/2026', 'Ông Trump nói Mỹ sẽ gia hạn thỏa thuận thương mại Mỹ Trung sắp hết hạn vào 10/1 (2027). Thỏa thuận đạt được ở Busan (Hàn Quốc) năm trước: Mỹ giảm thuế với hàng Trung Quốc, Bắc Kinh nới hạn chế xuất khẩu đất hiếm. Bài báo không nêu thời hạn gia hạn.', 'Al Jazeera, "Trump says US will extend trade truce with China" (10/12/2026)'],
        ['11/2026', 'Chính quyền công bố thuế quan mới với hơn một chục đối tác thương mại. Theo bài, hàng Trung Quốc chịu mức 20%, cộng với 25% từ nhiệm kỳ đầu của ông Trump.', 'Al Jazeera (bài đã dẫn); chưa đối chiếu văn bản chính thức của Nhà Trắng hoặc USTR'],
        ['16/12/2026', 'Phía Trung Quốc (Tân Hoa Xã) nói ông Trump cho biết Mỹ sẵn sàng xuất khẩu thêm chip sang Trung Quốc; Bloomberg đưa tin Trung Quốc nói ông cam kết "hợp tác" về chip trong bữa tối với ông Tập.', 'CNBC (tiêu đề, 16/12/2026) và Bloomberg (tiêu đề, 16/12/2026); chỉ đọc được tiêu đề, chưa thấy xác nhận từ phía Mỹ']
      ],
      note: 'Phần chip là lời thuật lại của phía Trung Quốc. Tôi chưa đọc được văn bản hay tuyên bố chính thức từ phía Mỹ, nên xem đây là chưa xác minh.',
      aims: 'Mục tiêu công khai: giảm thâm hụt thương mại, mua thêm nông sản và hàng hóa Mỹ (ông Trump nêu đậu tương), duy trì lợi thế công nghệ.',
      infer: 'Suy luận: việc vừa gia hạn đình chiến vừa giữ chip cho thấy Washington dùng thuế quan và kiểm soát công nghệ như công cụ thương lượng song song, nên chính sách có thể đổi nhanh theo từng vòng đàm phán.',
      scenarios: [
        ['Gia hạn đình chiến trước 10/1/2027, giữ nguyên khung hiện tại', 65, 'Thông báo chính thức về thời hạn gia hạn', 'Không có văn bản gia hạn đến sát hạn'],
        ['Đình chiến đổ vỡ, thuế quan và hạn chế xuất khẩu tăng trở lại', 20, 'Mỹ ban hành biện pháp mới nhắm vào Trung Quốc', 'Hai bên đàm phán thêm các điều khoản'],
        ['Đạt thỏa thuận rộng hơn gồm chip và hàng hóa', 15, 'Công bố văn bản thỏa thuận chi tiết', 'Phía Mỹ phủ nhận cam kết về chip']
      ],
      impact: 'Thuế quan và kiểm soát chip ảnh hưởng cổ phiếu công nghệ, bán dẫn và chuỗi cung ứng châu Á. Việt Nam có thể hưởng lợi từ dịch chuyển sản xuất nhưng cũng chịu rủi ro khi Mỹ siết quy tắc xuất xứ. Đây là suy luận, không phải kết quả đã xảy ra.' },
    { id: 'cn', name: 'Chính phủ Trung Quốc', color: '#EF4444', icon: 'CN',
      headline: 'Giữ đình chiến với Mỹ, dùng đất hiếm và đối thoại cấp cao làm đòn bẩy.',
      facts: [
        ['2025 (Busan)', 'Trong thỏa thuận đình chiến, Bắc Kinh đồng ý nới hạn chế cung ứng đất hiếm, đổi lại Mỹ giảm thuế.', 'Al Jazeera, 10/12/2026'],
        ['Giữa 12/2026', 'Ông Tập Cận Bình và ông Trump gặp nhau tại G20 ở Miami; theo Al Jazeera đây là cuộc gặp thứ tư giữa hai người trong năm. Phía Trung Quốc thuật lại rằng ông Trump cam kết hợp tác về chip.', 'Al Jazeera (10/12/2026, nêu kế hoạch gặp); Bloomberg (16/12/2026, tiêu đề)'],
        ['21 đến 22/12/2026', 'Ngân hàng trung ương Trung Quốc giữ LPR không đổi (xem mục PBoC). MUFG nhận định căng thẳng công nghệ Mỹ Trung vẫn hạn chế đà tăng của nhân dân tệ.', 'TMGM; MUFG Research qua FinScans']
      ],
      note: 'Tôi chưa tìm được tuyên bố chính thức bằng văn bản của Bộ Thương mại hay Bộ Ngoại giao Trung Quốc về cuộc gặp. Các điểm trên là tin từ báo chí.',
      aims: 'Mục tiêu công khai gần nhất: giữ ổn định quan hệ thương mại, được tiếp cận chip tiên tiến, giữ thị trường xuất khẩu.',
      infer: 'Suy luận: Bắc Kinh có công cụ riêng là đất hiếm, nên có động cơ giữ đình chiến nhưng không muốn mất đòn bẩy này; việc nới đất hiếm có thể bị siết lại nếu quan hệ xấu đi.',
      scenarios: [
        ['Duy trì đình chiến, cung ứng đất hiếm ổn định', 60, 'Gia hạn thỏa thuận trước 10/1/2027', 'Trung Quốc công bố hạn chế mới'],
        ['Căng thẳng tái diễn quanh chip hoặc thuế quan', 25, 'Hai bên áp biện pháp mới lên nhau', 'Có thêm vòng đàm phán thành công'],
        ['Tiến tới thỏa thuận rộng hơn gồm cả chip', 15, 'Văn bản chính thức từ cả hai phía', 'Phía Mỹ bác bỏ']
      ],
      impact: 'Quan hệ Mỹ Trung ổn định giúp giá hàng hóa, chuỗi cung ứng châu Á và tâm lý thị trường bớt biến động. Rủi ro đứt gãy đất hiếm là rủi ro đuôi cho ngành công nghiệp toàn cầu.' },
    { id: 'bigfunds', name: 'Quỹ và tập đoàn lớn của Mỹ (Berkshire, Bridgewater...)', color: '#A3E635', icon: '13F',
      headline: 'Hồ sơ 13F cho thấy họ đang nắm gì, nhưng không cho biết họ sắp làm gì.',
      facts: [
        ['Nộp 16/11/2026', 'Hồ sơ 13F quý 3/2026 của Berkshire Hathaway: tổng giá trị khoảng 304,2 tỷ USD, 30 vị thế; bốn khoản lớn nhất gồm Apple, American Express, Coca-Cola, Alphabet. Quý 2/2026: 29 vị thế, khoảng 299,3 tỷ USD.', '13f.info (trang tổng hợp dữ liệu từ hồ sơ nộp SEC; chưa đối chiếu trực tiếp trên EDGAR vì máy thử không truy cập được sec.gov)'],
        ['Q3/2026', 'Bridgewater Associates: danh mục 13F khoảng 22,99 tỷ USD, 974 mục.', 'sec-api.io (chỉ đọc được tiêu đề; chưa xác minh)'],
        ['Lịch tới', 'Hồ sơ 13F quý 4/2026 phải nộp trong vòng 45 ngày sau cuối quý, tức khoảng 14/2/2027.', 'Quy định của SEC về mẫu 13F']
      ],
      note: 'Hạn chế quan trọng: 13F chỉ cho thấy cổ phiếu niêm yết ở Mỹ đang nắm giữ (vị thế mua), có độ trễ tới 45 ngày, không cho thấy tiền mặt, vị thế bán khống, hay danh mục ngoài Mỹ. Một số bài viết nói Berkshire có khoản tiền mặt khoảng 377 tỷ USD; tôi chưa xác minh được con số này nên không dùng.',
      aims: 'Không có tuyên bố công khai nào về kế hoạch sắp tới của các quỹ này mà tôi xác minh được.',
      infer: 'Suy luận: không thể đoán hành động tương lai chỉ từ hồ sơ 13F. Việc danh mục Berkshire tập trung vào vài tên tuổi lớn cho thấy phong cách đầu tư tập trung, nhưng đó là mô tả, không phải dự báo.',
      scenarios: [
        ['Hồ sơ 13F quý 4 cho thấy thay đổi nhỏ, vẫn tập trung vào các tên lớn', 60, 'Số vị thế quanh 30 và top 4 giữ nguyên', 'Có thay đổi lớn về cơ cấu'],
        ['Có thay đổi cơ cấu rõ rệt (bán lớn hoặc mua mới đáng kể)', 40, 'Hồ sơ nộp tháng 2/2027 cho thấy khác biệt lớn', 'Danh mục giữ nguyên']
      ],
      impact: 'Đừng bắt chước hồ sơ 13F một cách máy móc: dữ liệu đã cũ, không thấy toàn cảnh, và quỹ lớn có mục tiêu, khung thời gian và khả năng chịu rủi ro khác bạn. Nhà đầu tư dài hạn nên dùng nó như một nguồn tham khảo ý tưởng, không phải tín hiệu mua bán.' },
    { id: 'vn', name: 'Chính phủ Việt Nam và Ngân hàng Nhà nước', color: '#F5B544', icon: '₫',
      headline: 'Ưu tiên tăng trưởng cao và lãi suất cho vay thấp, trong khi lạm phát gần 4,4%.',
      facts: [
        ['4/12/2026', 'Nghị quyết 418/NQ-CP của Chính phủ (phiên họp tháng 11) giao NHNN theo dõi sát tỷ giá, lãi suất, tín dụng; bảo đảm thanh khoản; tiếp tục yêu cầu các tổ chức tín dụng giảm chi phí để hạ mặt bằng lãi suất cho vay; xây dựng kịch bản vốn tín dụng 2027 cùng Bộ Tài chính.', 'CafeBiz, "Chính phủ có chỉ đạo mới đối với Ngân hàng Nhà nước về lãi suất và tỷ giá" (9/12/2026)'],
        ['11/2026', 'CPI tháng 11 ước tăng khoảng 4,41% so với cùng kỳ, bình quân 11 tháng 4,44%. Tỷ giá USD/VND bình quân tăng 0,48% so với cuối 2025.', 'CafeBiz (bài đã dẫn, dẫn số liệu Chính phủ)'],
        ['11 và 12/2026', 'NHNN giữ nguyên các lãi suất điều hành; điều tiết thanh khoản qua thị trường mở; hai đợt hoán đổi ngoại tệ kỳ hạn 6 tháng trong tháng 11 và 12, tổng 4 tỷ USD, bơm ra khoảng 98.000 tỷ đồng. Tín dụng đến 20/11 tăng 13,63%.', 'Bnews, "Ngân hàng Việt Nam 2026 - Giữ ổn định, mở đường tăng trưởng"'],
        ['2027', 'Theo tiêu đề báo Thời báo Ngân hàng, Đảng bộ Chính phủ đặt quyết tâm phấn đấu tăng trưởng kinh tế từ 10% trở lên trong năm 2027.', 'Thời báo Ngân hàng (chỉ đọc được tiêu đề; chưa kiểm tra nội dung chi tiết)']
      ],
      note: 'Hai nguồn mô tả tỷ giá cuối kỳ hơi khác nhau (bình quân tăng 0,48% so với cuối 2025, hoặc thấp hơn cuối 2025 khoảng 1% tại một thời điểm), nên app chỉ nêu số bình quân của CafeBiz.',
      aims: 'Mục tiêu chính phủ tự nêu: giữ ổn định vĩ mô, kiểm soát lạm phát, giảm lãi suất cho vay để hỗ trợ tăng trưởng.',
      infer: 'Suy luận: mục tiêu tăng trưởng rất cao (từ 10%) cần tín dụng lớn, trong khi Fed tăng lãi suất và USD mạnh gây áp lực lên VND. Hai mục tiêu này kéo ngược nhau, nên NHNN có thể phải dùng công cụ như hoán đổi ngoại tệ và điều tiết thanh khoản thay vì tăng lãi suất điều hành.',
      scenarios: [
        ['Giữ lãi suất điều hành, dùng hoán đổi và thị trường mở để ổn định tỷ giá', 50, 'Tiếp tục các đợt swap; tỷ giá biến động hẹp', 'USD/VND tăng nhanh bất thường'],
        ['Phải thắt chặt thanh khoản hoặc tăng lãi suất vì tỷ giá và lạm phát', 30, 'CPI vượt 5%; USD/VND tăng mạnh; Fed tăng tiếp', 'Lạm phát và tỷ giá đi ngang'],
        ['Nới thêm để đẩy tăng trưởng, lãi suất cho vay giảm rõ rệt', 20, 'Lạm phát hạ về dưới 4%; Fed chậm lại', 'Lạm phát tiếp tục trên 4,4%']
      ],
      impact: 'Cổ phiếu ngân hàng và bất động sản nhạy với lãi suất và tín dụng. Tỷ giá tăng làm nhà đầu tư nước ngoài thận trọng hơn. Người chỉ giữ tiền đồng chịu trọn rủi ro tỷ giá.' },
    { id: 'boj', name: 'Ngân hàng Trung ương Nhật Bản (BoJ) và Ngân hàng Trung ương châu Âu (ECB)', color: '#C084FC', icon: '¥',
      headline: 'Cả hai cùng tăng lãi suất giữa tháng 12/2026.',
      facts: [
        ['17 đến 18/12/2026', 'BoJ tăng lãi suất chính sách từ 1,25% lên 1,5%, mức cao nhất từ 1995, nhằm hạn chế đồng yên yếu do chênh lệch lãi suất với Mỹ. Đồng đô la ở vùng cao 160 yên trong đầu tháng 12.', 'Osolto (bản xem trước 14/12); các bản tin tổng hợp ngày 18/12 của TMGM và The Daily Scout xác nhận mức 1,5%'],
        ['17/12/2026', 'ECB tăng lãi suất tiền gửi từ 2,50% lên 2,75%, lý do được nêu là lạm phát liên quan giá năng lượng từ xung đột Trung Đông. Đa số nhỏ giới kinh tế dự kiến thêm một lần tăng trong quý 1/2027.', 'Osolto (kỳ vọng trước họp, Reuters poll); TMGM Daily Financial Breakfast 18/12/2026 (xác nhận mức 2,75%)']
      ],
      note: 'Tôi chỉ đọc được đầy đủ bản xem trước ngày 14/12 và các tiêu đề xác nhận kết quả. Chi tiết biểu quyết và lời hướng dẫn chưa được kiểm chứng.',
      aims: 'Mục tiêu tự nêu: BoJ kiềm chế đồng yên yếu và lạm phát nhập khẩu; ECB kiềm chế lạm phát do năng lượng.',
      infer: 'Suy luận: khi Fed, ECB và BoJ cùng tăng, điều kiện tài chính toàn cầu thắt chặt đồng thời. Với Nhật, đồng yên mạnh lên có thể buộc các nhà đầu tư dùng yên để vay giá rẻ phải đóng vị thế, từng gây các đợt bán tháo nhanh trên thị trường cổ phiếu và crypto trước đây.',
      scenarios: [
        ['Tăng thêm chậm rãi, đồng yên ổn định dần', 50, 'Chênh lệch lãi suất Mỹ Nhật thu hẹp', 'USD/JPY lại vượt các đỉnh gần đây'],
        ['Đồng yên tăng mạnh, thị trường biến động do đóng vị thế vay yên', 25, 'USD/JPY giảm nhanh trong vài ngày, VIX tăng', 'Yên tiếp tục yếu'],
        ['BoJ và ECB tạm dừng vì kinh tế yếu', 25, 'Dữ liệu tăng trưởng suy yếu; giá năng lượng giảm', 'Lạm phát tăng']
      ],
      impact: 'Biến động của đồng yên là nguồn rủi ro đột ngột cho cổ phiếu Nhật, Hàn và cả crypto. Khoản đầu tư bằng tiền vay chịu ảnh hưởng nặng nhất.' },
    { id: 'pboc', name: 'Ngân hàng Trung ương Trung Quốc (PBoC)', color: '#F472B6', icon: '¥',
      headline: 'Giữ nguyên lãi suất cho vay chuẩn tháng thứ 19 liên tiếp.',
      facts: [
        ['21/12/2026', 'PBoC giữ nguyên lãi suất cho vay cơ sở (LPR) kỳ hạn 1 năm ở 3,00% và kỳ hạn 5 năm ở 3,50%, tháng thứ 19 liên tiếp không đổi.', 'TMGM, "Confirmed: PBOC leaves Loan Prime Rates unchanged in December"; FinScans (21/12/2026); Tilt.now'],
        ['22/12/2026', 'MUFG nhận định đà tăng của nhân dân tệ bị hạn chế bởi thiên hướng nới lỏng của PBoC và căng thẳng công nghệ Mỹ Trung.', 'MUFG Research, "Asia FX Talk" (22/12/2026), qua FinScans']
      ],
      note: 'Chỉ đọc được tiêu đề và đoạn trích của các bài này; chi tiết chính sách khác (dự trữ bắt buộc, kích thích tài khóa) chưa được kiểm chứng.',
      aims: 'Mục tiêu được nêu: ưu tiên ổn định.',
      infer: 'Suy luận: PBoC bị kẹt giữa nhu cầu hỗ trợ kinh tế và việc tránh làm nhân dân tệ yếu khi Fed đang thắt chặt, nên chọn đứng yên.',
      scenarios: [
        ['Tiếp tục giữ nguyên LPR trong quý 1/2027', 60, 'Số liệu tăng trưởng ổn định, nhân dân tệ chịu sức ép', 'PBoC công bố cắt giảm lãi suất hoặc dự trữ bắt buộc'],
        ['Nới lỏng thêm (cắt lãi suất hoặc dự trữ bắt buộc)', 30, 'Dữ liệu bất động sản và tiêu dùng yếu', 'Dữ liệu cải thiện'],
        ['Căng thẳng thương mại hoặc công nghệ buộc điều chỉnh mạnh', 10, 'Mỹ ban hành biện pháp mới', 'Hai bên đàm phán dịu lại']
      ],
      impact: 'Trung Quốc ảnh hưởng đến giá hàng hóa và dòng thương mại với Việt Nam. Nhân dân tệ yếu có thể tạo áp lực cạnh tranh cho hàng xuất khẩu Việt Nam.' },
    { id: 'funds', name: 'Quỹ và nhà đầu tư nước ngoài tại thị trường Việt Nam', color: '#22D3EE', icon: '◈',
      headline: 'Khối ngoại bán ròng kỷ lục dù Việt Nam vừa được nâng hạng.',
      facts: [
        ['21/9/2026', 'FTSE Russell chính thức nâng Việt Nam lên nhóm thị trường mới nổi thứ cấp.', 'Vietstock, "Dòng vốn quỹ ngoại vẫn chưa đảo chiều sau cột mốc nâng hạng" (12/2026)'],
        ['11 tháng 2026', 'Khối ngoại bán ròng khoảng 133 nghìn tỷ đồng trên HOSE, vượt tổng bán ròng cả năm 2025 (khoảng 125 nghìn tỷ). Đến hết tháng 11 chưa có tháng nào mua ròng.', 'Vietstock (bài đã dẫn)'],
        ['9 tháng 2026', 'Các quỹ ETF cổ phiếu Việt Nam bị rút ròng khoảng 6,7 nghìn tỷ đồng. Vốn của quỹ thụ động theo nâng hạng được dự kiến giải ngân thành 4 đợt đến tháng 9/2027, đợt đầu còn nhỏ.', 'Vietstock (bài đã dẫn)']
      ],
      note: 'Phần về quỹ lớn của Mỹ, như Berkshire Hathaway hay Bridgewater, tôi tìm được nhiều bài phân tích về danh mục nhưng chưa đối chiếu được báo cáo gốc của họ (hồ sơ 13F), nên chưa đưa vào đây.',
      aims: 'Quỹ thụ động tuân theo quy tắc chỉ số; quỹ chủ động quyết định theo định giá, tỷ giá và triển vọng lợi nhuận. Không có mục tiêu công khai nào chung cho "các quỹ".',
      infer: 'Suy luận: nhà đầu tư nước ngoài có thể đang bán vì tỷ giá, lạm phát và định giá, trong khi dòng vốn thụ động theo nâng hạng chủ yếu đến năm 2027. Đây là suy luận, không có tuyên bố nào của quỹ xác nhận lý do.',
      scenarios: [
        ['Khối ngoại vẫn bán ròng nhưng giảm dần, dòng vốn thụ động bắt đầu vào năm 2027', 45, 'Số tháng mua ròng tăng; ETF hết bị rút', 'Bán ròng vẫn lớn mỗi tháng'],
        ['Khối ngoại quay lại mua ròng rõ rệt', 25, 'Tỷ giá ổn định, lạm phát dưới 4%, định giá hấp dẫn', 'USD mạnh lên tiếp'],
        ['Bán ròng kéo dài cả quý 1/2027', 30, 'Fed tăng thêm, tỷ giá chịu sức ép', 'Tín hiệu đảo chiều dòng vốn']
      ],
      impact: 'Dòng vốn ngoại ảnh hưởng mạnh đến nhóm vốn hóa lớn trong VN30. Nhà đầu tư dài hạn trong nước không cần chạy theo khối ngoại: mua đều, ưu tiên doanh nghiệp có lợi nhuận và dòng tiền thật.' }
  ],
  reading: [
    'Quyết định công khai không phải thao túng: tăng hoặc giảm lãi suất, can thiệp tỷ giá, hoán đổi ngoại tệ đều là công cụ chính sách được công bố.',
    'Thao túng (như Libor hay Madoff) chỉ được gọi tên khi tòa án hoặc cơ quan quản lý đã xác nhận, xem tab Thiên nga đen & Thao túng.',
    'Xác suất ở đây là ước lượng chủ quan của Claude để bạn hình dung mức độ, không phải dự báo có độ chính xác đã được kiểm định.',
    'Đây là thông tin tham khảo, không phải khuyến nghị đầu tư cá nhân.'
  ]
};
