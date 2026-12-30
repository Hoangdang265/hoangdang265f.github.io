// Câu chuyện kể lại chi tiết cho các vụ trong blackswan.js (khớp theo id).
// Quy tắc: chỉ dùng sự kiện, ngày tháng, con số có trong nguồn đã nêu ở mục tương ứng.
// Không dựng cảnh, không bịa lời thoại. Chỗ nào là nhận định được ghi rõ là nhận định.
const STORIES = {
  barings: {
    hook: 'Một ngân hàng 233 tuổi biến mất chỉ vì một nhân viên trẻ giấu thua lỗ trong một tài khoản đánh số 88888.',
    parts: [
      ['Nhân vật và bối cảnh', 'Barings là một trong những ngân hàng lâu đời nhất nước Anh, thành lập năm 1762. Đầu thập niên 1990, Nick Leeson được cử sang Singapore, nơi anh phụ trách cả giao dịch lẫn bộ phận thanh toán, bù trừ của Barings Futures Singapore. Đây là điểm mấu chốt: người đặt lệnh cũng là người tự kiểm tra lệnh của mình. Anh giao dịch hợp đồng tương lai Nikkei trên sàn SIMEX (Singapore) và Osaka.'],
      ['Tài khoản 88888', 'Leeson dùng một "tài khoản lỗi" mang số 88888 để che các khoản lỗ. Theo lời kể trong hồi ký "Rogue Trader" (1996), thay vì báo lỗ, anh tăng cược để gỡ lại, và con số lỗ cứ phình ra. Trụ sở London vẫn nhìn thấy những khoản lãi đẹp đẽ trên giấy, và nhiều lần chuyển thêm tiền cho chi nhánh Singapore mà không đối chiếu kỹ.'],
      ['Bước ngoặt: 17/1/1995', 'Trận động đất Kobe xảy ra ngày 17/1/1995. Thị trường Nhật lao dốc, trong khi vị thế của Leeson đặt cược rằng chỉ số Nikkei sẽ không giảm mạnh. Anh tiếp tục gia tăng vị thế để cố đẩy thị trường quay lại, nhưng thị trường tiếp tục đi ngược hướng.'],
      ['Sụp đổ', 'Khoản lỗ tích lũy lên khoảng 827 triệu bảng Anh, lớn hơn toàn bộ vốn của ngân hàng. Leeson rời Singapore cuối tháng 2/1995 và bị bắt giữ ở Frankfurt (Đức) đầu tháng 3, sau đó bị dẫn độ về Singapore. Ngày 26/2/1995 Barings tuyên bố mất khả năng thanh toán; ngân hàng sau đó được tập đoàn ING mua lại với giá tượng trưng 1 bảng Anh.'],
      ['Hậu quả', 'Leeson bị tòa Singapore kết án 6 năm rưỡi tù (cuối 1995). Báo cáo điều tra của Anh và Singapore chỉ ra thất bại của kiểm soát nội bộ: không tách bạch giữa giao dịch và hậu trường, ban lãnh đạo không hiểu hoạt động phái sinh mà họ đang tài trợ.']
    ],
    note: 'Điều nên nhớ: đây không phải vụ "thị trường thao túng ngân hàng", mà là vụ một cá nhân giấu lỗ và một tổ chức thiếu kiểm soát. Cả hai điều này đều đã được các cuộc điều tra chính thức xác nhận.'
  },
  ltcm: {
    hook: 'Các giáo sư từng đoạt Nobel, những nhà giao dịch huyền thoại Phố Wall, và một quỹ lớn đến mức Cục Dự trữ Liên bang New York phải triệu tập các ngân hàng vào phòng họp để cứu cả hệ thống.',
    parts: [
      ['Nhân vật và bối cảnh', 'Long-Term Capital Management (LTCM) lập năm 1994 bởi John Meriwether, cựu trader của Salomon Brothers. Hội đồng của quỹ có Myron Scholes và Robert Merton, hai người sau đó nhận giải Nobel Kinh tế năm 1997 vì công trình định giá quyền chọn. Quỹ nhận tiền của nhà đầu tư giàu có và các tổ chức lớn, và vài năm đầu cho lợi nhuận rất cao.'],
      ['Chiến lược', 'LTCM tìm những cặp tài sản có giá lệch nhỏ so với quan hệ lịch sử (ví dụ hai loại trái phiếu gần giống nhau), đặt cược rằng chênh lệch sẽ thu hẹp. Lợi nhuận mỗi giao dịch rất nhỏ nên quỹ dùng đòn bẩy cực lớn. Theo Roger Lowenstein trong "When Genius Failed" (2000), tổng tài sản của quỹ lên tới hàng trăm tỷ USD trên vốn chủ sở hữu chỉ vài tỷ.'],
      ['Bước ngoặt: 17/8/1998', 'Nga vỡ nợ trái phiếu nội tệ ngày 17/8/1998. Nhà đầu tư toàn cầu đổ xô sang trái phiếu chính phủ Mỹ an toàn, làm các chênh lệch giá mà LTCM đặt cược sẽ thu hẹp lại giãn rộng ra, ngược hoàn toàn với mô hình. Nhiều vị thế khác nhau của quỹ cùng thua một lúc, trong khi mô hình coi chúng là độc lập.'],
      ['Sụp đổ và giải cứu', 'Vốn của quỹ cạn nhanh trong vài tuần. Ngày 23/9/1998, Cục Dự trữ Liên bang New York tập hợp 14 ngân hàng và tổ chức tài chính để góp khoảng 3,6 tỷ USD tiếp quản quỹ, vì lo việc bán tháo cưỡng bức các vị thế khổng lồ sẽ gây hỗn loạn thị trường. Điểm cần nói rõ: Fed đứng ra triệu tập và môi giới, còn tiền do các ngân hàng tư nhân bỏ ra.'],
      ['Hậu quả', 'Quỹ được thanh lý dần trong những năm sau đó. Bài học được rút ra ở tầm chính sách là các ngân hàng cho vay quá dễ dãi với quỹ đòn bẩy cao, và thị trường phái sinh cần được giám sát hệ thống chặt hơn.']
    ],
    note: 'Không có kết luận gian lận ở vụ này. Đây là thất bại của mô hình và đòn bẩy. Nhận định của Lowenstein là các mô hình dựa trên dữ liệu quá khứ đã đánh giá thấp xác suất của sự kiện cực đoan.'
  },
  enron: {
    hook: 'Công ty năng lượng được tạp chí Fortune bình chọn "sáng tạo nhất nước Mỹ" nhiều năm liền, rồi nộp đơn phá sản chỉ vài tuần sau khi lãnh đạo tuyên bố mọi thứ vẫn ổn.',
    parts: [
      ['Nhân vật và bối cảnh', 'Enron ở Houston, Texas, do Kenneth Lay dẫn dắt, với Jeffrey Skilling là người vạch chiến lược kinh doanh giao dịch năng lượng và Andrew Fastow là giám đốc tài chính. Từ công ty đường ống khí đốt, Enron biến thành sàn giao dịch điện, khí, và hàng loạt hợp đồng phái sinh. Giá cổ phiếu đạt đỉnh khoảng 90 USD vào năm 2000.'],
      ['Cách che giấu', 'Theo hồ sơ tòa án và cuốn "The Smartest Guys in the Room" (McLean và Elkind, 2003), Enron dùng kế toán ghi nhận lợi nhuận tương lai ngay lập tức, và lập nhiều pháp nhân ngoài bảng cân đối do chính Fastow điều hành (như các thực thể LJM) để chuyển nợ ra ngoài sổ sách và tạo giao dịch tự mua bán với chính mình.'],
      ['Bước ngoặt: mùa thu 2001', 'Tháng 8/2001 Skilling từ chức bất ngờ sau chưa đầy nửa năm làm CEO. Tháng 10/2001 Enron công bố khoản lỗ lớn và điều chỉnh vốn chủ sở hữu liên quan đến các thực thể của Fastow. Cổ phiếu lao dốc, SEC mở điều tra.'],
      ['Sụp đổ', 'Enron nộp đơn phá sản ngày 2/12/2001, khi đó là vụ phá sản lớn nhất lịch sử Mỹ. Hàng nghìn nhân viên mất việc, nhiều người mất phần lớn tiền hưu trí vì giữ toàn bộ tiết kiệm bằng cổ phiếu công ty.'],
      ['Hậu quả pháp lý', 'Fastow nhận tội và bị tù 6 năm. Skilling bị kết án năm 2006 (mức án sau đó được giảm xuống 14 năm). Kenneth Lay bị kết tội tháng 5/2006 nhưng qua đời tháng 7/2006 trước khi tuyên án. Hãng kiểm toán Arthur Andersen bị kết tội cản trở công lý năm 2002 và sụp đổ; bản án này sau đó bị Tòa tối cao Mỹ hủy năm 2005 nhưng hãng đã không còn. Quốc hội Mỹ thông qua đạo luật Sarbanes–Oxley năm 2002 để siết kế toán và kiểm toán.']
    ],
    note: 'Các sự kiện trên đều dựa trên phán quyết tòa án và hồ sơ SEC, không phải suy đoán. Điểm lưu ý: đừng đồng nhất việc Arthur Andersen sụp đổ với việc hãng bị kết luận phạm tội ở mức phán quyết cuối cùng.'
  },
  madoff: {
    hook: 'Một cựu chủ tịch sàn Nasdaq quản lý hàng chục tỷ USD, trả lãi đều đặn gần như mọi năm. Một nhà phân tích gửi cảnh báo cho SEC nhiều lần, nhưng không ai nghe.',
    parts: [
      ['Nhân vật và bối cảnh', 'Bernard Madoff từng là chủ tịch sàn Nasdaq và điều hành công ty môi giới Bernard L. Madoff Investment Securities ở New York. Danh tiếng, quan hệ trong cộng đồng và vẻ ngoài kín tiếng giúp ông thu hút tiền từ cá nhân, quỹ từ thiện và các quỹ đầu tư khác. Ông tuyên bố dùng chiến lược quyền chọn "split-strike conversion" để tạo lợi nhuận đều đặn.'],
      ['Người cảnh báo', 'Harry Markopolos, một chuyên gia phân tích định lượng, kết luận số liệu của Madoff không thể thực hiện được về mặt toán học. Ông gửi cảnh báo cho SEC từ năm 1999, và gửi bản đề xuất dài hơn năm 2005 với tiêu đề nói thẳng đây là "quỹ đầu tư lớn nhất thế giới đang là một vụ lừa đảo". Câu chuyện này được ông kể trong hồi ký "No One Would Listen" (2010).'],
      ['Bước ngoặt: tháng 12/2008', 'Khủng hoảng tài chính khiến nhiều nhà đầu tư đồng loạt xin rút tiền, tổng cộng khoảng 7 tỷ USD, và Madoff không còn tiền mới để trả. Ngày 11/12/2008 ông bị FBI bắt giữ sau khi theo các cáo buộc thừa nhận với con trai rằng toàn bộ hoạt động là một "Ponzi scheme" khổng lồ.'],
      ['Con số', 'Bản kê tài khoản gửi khách hàng cho thấy tổng số dư khoảng 65 tỷ USD, nhưng đó là con số trên giấy, bao gồm cả "lãi" ảo. Số tiền thực tế khách hàng đã gửi vào thấp hơn nhiều, và quỹ bồi thường do người được ủy thác phá sản quản lý vẫn đang thu hồi tiền để chia lại cho nạn nhân.'],
      ['Hậu quả', 'Tháng 3/2009 Madoff nhận tội và bị tuyên 150 năm tù. Ông qua đời trong tù vào tháng 4/2021. Báo cáo nội bộ của SEC sau đó thừa nhận cơ quan này đã nhiều lần nhận cảnh báo nhưng điều tra không đủ sâu.']
    ],
    note: 'Cả bản án và báo cáo thanh tra nội bộ SEC đều là tài liệu chính thức. Phần lời kể của Markopolos là hồi ký của một người trong cuộc, nên cần đọc cùng báo cáo của SEC.'
  },
  libor: {
    hook: 'Con số mà thế giới dùng để định giá hàng trăm nghìn tỷ USD hợp đồng và khoản vay hóa ra là kết quả của một cuộc "khảo sát lời khai", và có người đã điền sai để hưởng lợi.',
    parts: [
      ['Libor là gì', 'Libor (London Interbank Offered Rate) là lãi suất tham chiếu hằng ngày được công bố dựa trên mức lãi suất mà các ngân hàng lớn tự báo là họ có thể vay liên ngân hàng. Từ thế chấp nhà cho tới phái sinh lãi suất, rất nhiều hợp đồng tài chính gắn với con số này.'],
      ['Điều gì sai', 'Vì chỉ dựa trên mức các ngân hàng tự báo cáo, hệ thống dễ bị lợi dụng. Hồ sơ điều tra của cơ quan quản lý Mỹ và Anh cho thấy một số trader tại các ngân hàng đã đề nghị đồng nghiệp trong bộ phận nộp số liệu điều chỉnh mức báo cáo để có lợi cho vị thế phái sinh của mình. Trong khủng hoảng 2008, có thời điểm ngân hàng báo thấp hơn thực tế để tránh bị nghi ngờ là yếu.'],
      ['Bước ngoặt: tháng 6/2012', 'Barclays đạt thỏa thuận với cơ quan quản lý Mỹ (CFTC, Bộ Tư pháp) và Anh (FCA), chấp nhận nộp phạt khoảng 453 triệu USD và thừa nhận các sai phạm. Chủ tịch điều hành Bob Diamond từ chức sau đó. Nhiều ngân hàng khác về sau cũng ký thỏa thuận với các cơ quan quản lý.'],
      ['Hậu quả', 'Anh cải tổ thẩm quyền quản lý chỉ số này, Martin Wheatley, khi đó ở cơ quan quản lý tài chính Anh, soạn báo cáo cải cách năm 2012. Sau cùng Libor bị loại bỏ dần và thay bằng các lãi suất dựa trên giao dịch thực tế, như SOFR ở Mỹ.']
    ],
    note: 'Các sai phạm có hồ sơ thỏa thuận chính thức. Tuy vậy, đừng suy rộng ra thành "mọi ngân hàng đều gian lận liên tục". Hồ sơ chính thức chỉ nói về những ngân hàng và giai đoạn cụ thể đã bị xử lý.'
  },
  archegos: {
    hook: 'Một quỹ gia đình mà ít người từng nghe tên đã giữ những vị thế khổng lồ trong cổ phiếu của các tập đoàn lớn, thông qua một "cửa sau" khiến cả thị trường không thấy.',
    parts: [
      ['Nhân vật và bối cảnh', 'Bill Hwang điều hành Archegos Capital Management, một "family office" quản lý tiền của chính ông nên không phải đăng ký như quỹ phòng hộ, và ít phải công bố vị thế. Ông từng là nhà quản lý quỹ thuộc hệ Tiger Cub (Tiger Asia) và từng bị cơ quan quản lý Mỹ xử phạt trước đó, nên đây không phải gương mặt mới.'],
      ['Cơ chế', 'Archegos dùng hợp đồng hoán đổi tổng lợi nhuận (total return swap) với nhiều ngân hàng. Nhờ đó, ngân hàng đứng tên cổ phiếu thực, Archegos hưởng chênh lệch giá, và vị thế khổng lồ không hiện ra trong các bản công bố sở hữu. Nhiều ngân hàng cùng cho vay với đòn bẩy lớn mà không biết các đối tác khác cũng làm giống vậy.'],
      ['Bước ngoặt: cuối tháng 3/2021', 'Cổ phiếu ViacomCBS giảm mạnh sau đợt phát hành cổ phiếu mới. Giá tài sản nền giảm kéo theo các lệnh gọi ký quỹ. Archegos không đủ tiền, các ngân hàng cùng đua nhau bán tài sản thế chấp trong cùng vài ngày.'],
      ['Sụp đổ', 'Theo các báo cáo công khai, Credit Suisse thua lỗ khoảng 5,5 tỷ USD và Nomura khoảng 2,9 tỷ USD, kéo theo các lãnh đạo mảng rủi ro của Credit Suisse phải ra đi. Giá cổ phiếu nhiều công ty bị bán tháo mạnh trong ngày.'],
      ['Hậu quả pháp lý', 'Bill Hwang bị kết tội thao túng thị trường và gian lận chứng khoán và bị tuyên 18 năm tù vào năm 2024.']
    ],
    note: 'Phán quyết đã có. Bài học chính là rủi ro tập trung: khi nhiều bên cho vay cùng một đối tác mà không nhìn thấy nhau, cả hệ thống có thể gặp cú sốc cùng lúc.'
  },
  ftx: {
    hook: 'Một trong những sàn tiền mã hóa lớn nhất thế giới, với người sáng lập là gương mặt được truyền thông ca ngợi, sụp đổ trong chưa đầy hai tuần.',
    parts: [
      ['Nhân vật và bối cảnh', 'Sam Bankman-Fried (SBF) lập quỹ giao dịch Alameda Research năm 2017 và sàn FTX năm 2019. Anh hiện diện trước công chúng như một nhà từ thiện theo triết lý "làm giàu để cho đi", tiếp xúc với chính trị gia ở Washington và tài trợ nhiều chiến dịch. Michael Lewis đã kể cận cảnh câu chuyện trong "Going Infinite" (2023).'],
      ['Mối quan hệ nguy hiểm', 'FTX và Alameda được cho là hai công ty độc lập, nhưng hồ sơ truy tố sau này cho thấy Alameda được phép vay tiền gửi của khách hàng FTX và bảng cân đối của Alameda phụ thuộc nhiều vào token FTT do chính FTX phát hành.'],
      ['Bước ngoặt: 2 đến 8/11/2022', 'Ngày 2/11/2022, CoinDesk đăng bài phân tích bảng cân đối của Alameda, cho thấy phần lớn tài sản là FTT. Ngày 6/11, giám đốc điều hành Binance là Changpeng Zhao thông báo sẽ bán số FTT mà Binance đang giữ. Khách hàng đồng loạt rút tiền khỏi FTX. FTX không đáp ứng được lệnh rút.'],
      ['Sụp đổ', 'FTX nộp đơn phá sản ngày 11/11/2022. SBF bị bắt ở Bahamas ngày 12/12/2022.'],
      ['Hậu quả pháp lý', 'Tháng 11/2023 bồi thẩm đoàn kết luận SBF phạm bảy tội danh gồm gian lận và âm mưu gian lận. Tháng 3/2024 anh bị tuyên 25 năm tù.']
    ],
    note: 'Các mốc thời gian và bản án là thông tin chính thức. Phần miêu tả tính cách và động cơ là quan điểm của tác giả sách, nên chỉ nên xem là một góc nhìn.'
  },
  southsea: {
    hook: 'Isaac Newton, người tính được quỹ đạo các hành tinh, được kể là đã mất một khoản lớn trong bong bóng South Sea. Điều đó cho thấy thông minh không bảo vệ bạn khỏi đám đông.',
    parts: [
      ['Bối cảnh', 'Công ty Biển Nam (South Sea Company) được thành lập năm 1711 với đặc quyền buôn bán ở Nam Mỹ. Trên thực tế lợi nhuận từ thương mại rất ít, nhưng công ty được dùng để xử lý nợ quốc gia Anh: năm 1720 công ty đề nghị nhận phần lớn nợ chính phủ đổi lấy cổ phiếu của mình.'],
      ['Cơn sốt', 'Giá cổ phiếu tăng vọt từ khoảng 128 bảng đầu năm 1720 lên khoảng 1.000 bảng vào mùa hè cùng năm. Nhiều công ty cổ phần khác cũng mọc lên theo, một số có mục đích mơ hồ. Quốc hội Anh thông qua "Bubble Act" tháng 6/1720 để hạn chế các công ty không có điều lệ hoàng gia, và điều đó vô tình khiến giới đầu tư dồn vào South Sea.'],
      ['Thao túng', 'Cuộc điều tra của Quốc hội năm 1721 phát hiện giám đốc công ty đã phân phát cổ phiếu cho chính trị gia và quan chức để đổi lấy sự ủng hộ. Giá cổ phiếu sụp đổ vào mùa thu 1720.'],
      ['Hậu quả', 'Nhiều nhà đầu tư phá sản. Chancellor of the Exchequer John Aislabie bị khai trừ khỏi Hạ viện và bị giam trong Tháp London, một số giám đốc bị tịch thu tài sản. Đây là một trong những ví dụ sớm nhất về thao túng thị trường có kết luận điều tra chính thức.']
    ],
    note: 'Về chuyện Newton: ông thực sự đầu tư vào South Sea và chịu lỗ nặng theo nhiều nguồn sử học. Câu nói nổi tiếng gắn với ông về "sự điên rồ của đám đông" nhiều khả năng là giai thoại, không có bằng chứng chắc chắn.'
  },
  tulip: {
    hook: 'Câu chuyện "người ta bán nhà để mua một củ hoa" được kể suốt 400 năm. Nhưng sử gia hiện đại nghi ngờ nó đúng đến đâu.',
    parts: [
      ['Câu chuyện phổ biến', 'Theo Charles Mackay trong "Extraordinary Popular Delusions and the Madness of Crowds" (1841), vào những năm 1630, giá củ hoa tulip hiếm ở Hà Lan tăng chóng mặt. Dân thường, thợ thủ công và thương nhân đổ xô mua rồi bán lại, đến đầu năm 1637 thị trường sụp đổ và gây ra thiệt hại lan rộng.'],
      ['Điểm tranh cãi', 'Anne Goldgar, trong "Tulipmania" (2007), tìm lại hồ sơ công chứng, di chúc và các văn bản gốc và nhận thấy rất ít bằng chứng về các vụ phá sản hàng loạt hay người dân thường mất cả cơ nghiệp. Theo bà, quy mô thiệt hại bị phóng đại, và phần lớn người tham gia là thương nhân khá giả. Đây là lý do mục này được xếp loại "Còn tranh cãi".'],
      ['Điều chắc chắn hơn', 'Giá của một số loại củ hoa hiếm quả thực tăng rất mạnh rồi giảm mạnh vào đầu năm 1637, và nhiều hợp đồng mua bán trước không được thực hiện. Mức độ tác động đến nền kinh tế Hà Lan nói chung thì không chắc.']
    ],
    note: 'Bài học kép: bong bóng là có thật, nhưng những câu chuyện dùng để minh họa nó cũng có thể bị thổi phồng. Hãy kiểm tra nguồn gốc của các huyền thoại tài chính.'
  }
};

Object.assign(STORIES, {
  pecora: {
    hook: 'Sau cú sụp đổ lớn nhất lịch sử Phố Wall, một công tố viên gốc nhập cư đã kéo các ông chủ ngân hàng quyền lực nhất nước Mỹ ra trước công chúng, và kết quả là hệ thống luật chứng khoán mà chúng ta dùng đến ngày nay.',
    parts: [
      ['Bối cảnh', 'Chỉ số Dow Jones đạt đỉnh tháng 9/1929 rồi sụp đổ vào cuối tháng 10, và tiếp tục giảm cho đến năm 1932, khi nó chỉ còn một phần nhỏ so với đỉnh. Hàng nghìn ngân hàng đóng cửa trong những năm sau đó. Công chúng Mỹ tin rằng Phố Wall đã đối xử bất công với họ, và Thượng viện mở điều tra.'],
      ['Cuộc điều trần', 'Ferdinand Pecora làm cố vấn trưởng của Ủy ban Ngân hàng Thượng viện từ đầu 1933. Qua điều trần công khai, ủy ban ghi nhận: các "pool" phối hợp mua bán để đẩy giá cổ phiếu; danh sách khách hàng ưu ái được mua cổ phiếu giá thấp hơn thị trường; ngân hàng thương mại vừa nhận tiền gửi vừa bán chứng khoán rủi ro cho khách; và nhiều xung đột lợi ích. Chi tiết các phiên điều trần được John Brooks kể lại trong "Once in Golconda" (1969).'],
      ['Hậu quả', 'Điều trần tạo sức ép chính trị để Quốc hội thông qua Đạo luật Ngân hàng 1933 (thường gọi là Glass-Steagall, tách ngân hàng thương mại khỏi ngân hàng đầu tư), Đạo luật Chứng khoán 1933 và Đạo luật Giao dịch Chứng khoán 1934, lập ra Ủy ban Chứng khoán và Giao dịch Mỹ (SEC).']
    ],
    note: 'Đây là điều tra của Quốc hội, không phải phán quyết hình sự đối với từng cá nhân. Điều được xác nhận là các tập quán và xung đột lợi ích đã được ghi vào biên bản điều trần và dẫn đến luật mới. Nhiều tập quán lúc đó chưa phạm luật.'
  },
  hunt: {
    hook: 'Hai anh em tỷ phú dầu mỏ Texas cố "mua cả thị trường bạc", và cú sụp đổ của họ năm 1980 suýt kéo theo cả hệ thống ngân hàng.',
    parts: [
      ['Nhân vật và động cơ', 'Nelson Bunker Hunt và William Herbert Hunt thừa kế khối tài sản dầu mỏ khổng lồ. Theo Stephen Fay trong "The Great Silver Bubble" (1982), họ lo ngại lạm phát và tin rằng bạc là nơi trú ẩn tài sản, nên mua một lượng bạc vật chất và hợp đồng tương lai rất lớn từ cuối thập niên 1970.'],
      ['Cơn sốt', 'Giá bạc tăng từ khoảng 6 USD một ounce đầu năm 1979 lên gần 50 USD vào tháng 1/1980. Sàn COMEX sau đó siết quy định ký quỹ và hạn chế mua mới (quy tắc chỉ cho phép đóng vị thế), làm lực cầu đầu cơ suy yếu.'],
      ['Thứ Năm Bạc: 27/3/1980', 'Giá bạc lao xuống còn khoảng 11 USD, các lệnh gọi ký quỹ không thể đáp ứng, và các công ty môi giới lớn lo ngại thua lỗ. Một nhóm ngân hàng được thu xếp cho nhà Hunt vay khoảng 1,1 tỷ USD để trả nợ, với sự khuyến khích của giới chức tài chính Mỹ vì lo cho sự ổn định hệ thống.'],
      ['Phán quyết', 'Năm 1988 một bồi thẩm đoàn dân sự trong vụ kiện của Minpeco kết luận nhà Hunt đã âm mưu thao túng thị trường bạc. Cùng năm, họ nộp đơn xin bảo hộ phá sản.']
    ],
    note: 'Phán quyết năm 1988 là phán quyết dân sự (về trách nhiệm bồi thường), không phải án hình sự. Con số giá được làm tròn từ các nguồn đã nêu.'
  },
  plaza: {
    hook: 'Năm nước giàu nhất thế giới họp kín trong một khách sạn ở New York để quyết định hạ giá đồng đô la, và hệ quả kéo dài hàng thập niên ở Nhật Bản.',
    parts: [
      ['Bối cảnh', 'Đầu thập niên 1980 đồng đô la lên giá rất mạnh, khiến hàng xuất khẩu Mỹ mất sức cạnh tranh và thâm hụt thương mại phình to. Áp lực bảo hộ thương mại ở Quốc hội Mỹ tăng lên.'],
      ['Thỏa thuận', 'Ngày 22/9/1985 bộ trưởng tài chính và thống đốc ngân hàng trung ương của nhóm G5 (Mỹ, Nhật, Tây Đức, Pháp, Anh) họp tại khách sạn Plaza, New York, và cùng tuyên bố sẽ phối hợp để các đồng tiền chủ chốt tăng giá so với đô la. Thông cáo được công bố công khai. Yoichi Funabashi kể lại tiến trình trong "Managing the Dollar" (1988).'],
      ['Hệ quả', 'Đồng yên tăng rất mạnh trong những năm sau. Nhật hạ lãi suất để chống suy giảm do xuất khẩu, và nhiều nhà kinh tế liên hệ điều này với bong bóng tài sản cuối thập niên 1980 cùng giai đoạn trì trệ kéo dài sau đó. Mức độ nhân quả vẫn đang được tranh luận.']
    ],
    note: 'Đây là thỏa thuận chính sách công khai, không phải âm mưu bí mật. Điều đáng học là chính sách tỷ giá do các chính phủ phối hợp có thể làm thay đổi hoàn toàn bối cảnh đầu tư.'
  },
  asia97: {
    hook: 'Một quyết định thả nổi đồng baht của Thái Lan ngày 2/7/1997 kéo theo cả khu vực. Ai là thủ phạm vẫn còn là câu hỏi tranh cãi.',
    parts: [
      ['Nền tảng mong manh', 'Nhiều nước Đông Nam Á neo tiền tệ của họ vào đô la Mỹ, vay nhiều ngoại tệ ngắn hạn và chạy thâm hụt vãng lai. Khi đô la mạnh lên và dòng vốn đảo chiều, áp lực lên tỷ giá tăng.'],
      ['Bước ngoặt', 'Ngày 2/7/1997 Thái Lan thả nổi đồng baht sau khi cạn kiệt dự trữ để bảo vệ tỷ giá. Khủng hoảng lan sang Indonesia, Hàn Quốc, Malaysia và các nước khác. IMF đưa ra các gói hỗ trợ kèm điều kiện thắt chặt. Ở Indonesia, khủng hoảng kinh tế góp phần dẫn đến việc Tổng thống Suharto từ chức tháng 5/1998.'],
      ['Tranh cãi', 'Thủ tướng Malaysia Mahathir Mohamad công khai đổ lỗi cho các nhà đầu cơ, trong đó có George Soros. Hầu hết các nhà kinh tế, như Paul Krugman, nhấn mạnh nguyên nhân gốc là neo tỷ giá và nợ ngoại tệ, với đầu cơ khuếch đại vấn đề chứ không tạo ra nó. Joseph Stiglitz thì phê phán cách IMF xử lý. Không có phán quyết nào kết luận có một âm mưu thao túng khu vực.']
    ],
    note: 'Mục này được xếp "còn tranh cãi" vì vai trò của đầu cơ chưa được xác lập; điều chắc chắn là các yếu tố cơ cấu (neo tỷ giá, nợ ngoại tệ) đóng vai trò lớn.'
  },
  dotcom: {
    hook: 'Trong khi công khai khuyên khách mua cổ phiếu internet, một số nhà phân tích nói trong thư nội bộ điều trái ngược. Chính thư nội bộ đó đã bị công bố.',
    parts: [
      ['Bong bóng', 'Chỉ số Nasdaq đạt đỉnh khoảng 5.000 điểm vào tháng 3/2000 rồi giảm hơn 70% trong hai năm rưỡi tiếp theo. Rất nhiều công ty internet chưa có lãi từng huy động vốn với định giá rất cao.'],
      ['Xung đột lợi ích', 'Ngân hàng đầu tư vừa bảo lãnh phát hành cổ phiếu cho các công ty này, vừa có bộ phận phân tích khuyến nghị cổ phiếu cho khách hàng. Cuộc điều tra do Tổng chưởng lý New York Eliot Spitzer dẫn đầu công bố các thư điện tử nội bộ, trong đó một số nhà phân tích như Henry Blodget (Merrill Lynch) có đánh giá riêng khác với khuyến nghị công khai.'],
      ['Dàn xếp', 'Năm 2003, các cơ quan quản lý Mỹ và 10 ngân hàng lớn đạt thỏa thuận dàn xếp khoảng 1,4 tỷ USD (Global Research Analyst Settlement), kèm cải cách buộc tách bạch hơn giữa phân tích và ngân hàng đầu tư. Blodget bị cấm vĩnh viễn làm việc trong ngành chứng khoán.']
    ],
    note: 'Các thỏa thuận dàn xếp thường không kèm lời nhận tội; điều được xác nhận là các cơ quan quản lý và ngân hàng đồng ý trả tiền và cải cách. Sách của John Cassidy và Robert Shiller bàn nhiều hơn về tâm lý bong bóng.'
  },
  gfc: {
    hook: 'Vài người nhìn ra trước rằng thị trường nhà ở Mỹ đang xây trên cát, và đặt cược ngược lại. Đa số còn lại, kể cả những người giỏi nhất, thì không.',
    parts: [
      ['Nền tảng', 'Cho vay thế chấp rủi ro cao (subprime) tăng mạnh ở Mỹ trong những năm giữa thập niên 2000. Các khoản vay được gói thành chứng khoán thế chấp rồi tái đóng gói thành CDO, bán cho nhà đầu tư toàn cầu, trong khi các hãng xếp hạng gán điểm cao cho nhiều sản phẩm trong đó.'],
      ['Người nhìn ra', 'Michael Lewis kể trong "The Big Short" (2010) về một nhóm nhỏ nhà đầu tư, như Michael Burry và John Paulson, đã đọc tài liệu cho vay và đặt cược rằng thị trường sẽ đổ vỡ. Nassim Taleb trong "The Black Swan" (2007) cũng cảnh báo hệ thống tài chính dễ vỡ.'],
      ['Sụp đổ', 'Ngân hàng đầu tư Lehman Brothers phá sản ngày 15/9/2008, khiến thị trường tín dụng toàn cầu đóng băng. Chính phủ Mỹ phải triển khai chương trình giải cứu TARP và Fed tung các biện pháp chưa từng có.'],
      ['Điều tra và dàn xếp', 'Ủy ban điều tra khủng hoảng tài chính Mỹ (FCIC) công bố báo cáo tháng 1/2011, kết luận khủng hoảng có thể tránh được và nêu nhiều thất bại trong quản lý và điều hành. Goldman Sachs dàn xếp 550 triệu USD với SEC năm 2010 về vụ CDO "Abacus", không thừa nhận hay phủ nhận cáo buộc.']
    ],
    note: 'Báo cáo FCIC không đồng thuận hoàn toàn: các thành viên đảng Cộng hòa nộp ý kiến bất đồng. Không nên diễn giải khủng hoảng như một âm mưu duy nhất; đó là sự kết hợp của chính sách, đòn bẩy, và hành vi của nhiều bên.'
  },
  flash: {
    hook: 'Trong khoảng 36 phút ngày 6/5/2010, hàng nghìn tỷ USD giá trị cổ phiếu Mỹ bốc hơi rồi gần như quay lại. Năm năm sau, một nhà giao dịch sống trong phòng ngủ ở London bị buộc tội.',
    parts: [
      ['Chuyện gì xảy ra', 'Chỉ số Dow Jones giảm khoảng 1.000 điểm chỉ trong vài phút rồi hồi phục gần hết trong cùng buổi chiều, một cú sốc chưa từng thấy. Nhiều cổ phiếu giao dịch ở mức giá phi lý trong thời gian ngắn.'],
      ['Điều tra chính thức', 'Báo cáo chung của SEC và CFTC (tháng 9/2010) nêu nguyên nhân chính là một lệnh bán rất lớn hợp đồng tương lai E-Mini S&P 500 được chạy bằng thuật toán, cộng với thanh khoản cạn đi khi các nhà tạo lập thị trường tự động rút lui.'],
      ['Navinder Sarao', 'Tháng 4/2015, cơ quan chức năng Mỹ bắt giữ Navinder Sarao tại Anh, cáo buộc ông dùng kỹ thuật "spoofing" (đặt rồi hủy lệnh ảo) trên hợp đồng E-Mini và góp phần vào cú sụp đổ. Ông nhận tội năm 2016. Ngày 28/1/2020 thẩm phán liên bang Virginia Kendall tuyên một năm quản thúc tại nhà. Liam Vaughan kể câu chuyện trong "Flash Crash" (2020).']
    ],
    note: 'Cần phân biệt: Sarao bị kết án về spoofing, một hành vi thao túng. Việc hành vi đó có phải nguyên nhân quyết định của cú sụp đổ hay không vẫn còn tranh luận, vì báo cáo SEC/CFTC năm 2010 nhấn mạnh một lệnh bán lớn khác. Vì vậy mục này nên được đọc như "một phần có phán quyết, một phần còn tranh luận".'
  },
  wirecard: {
    hook: 'Một "ngôi sao" fintech Đức tuyên bố có gần hai tỷ euro tiền mặt ở châu Á. Khi kiểm toán đòi chứng minh, số tiền đó không ai tìm thấy.',
    parts: [
      ['Nhân vật và bối cảnh', 'Wirecard là công ty xử lý thanh toán trụ sở gần Munich, từng gia nhập chỉ số DAX năm 2018. Cựu CEO Markus Braun và cựu giám đốc vận hành Jan Marsalek là hai gương mặt chính. Phóng viên Dan McCrum của Financial Times đã đăng nhiều bài từ năm 2015 đặt nghi vấn về kế toán của công ty, và kể lại cuộc chiến này trong "Money Men" (2022).'],
      ['Bước ngoặt: tháng 6/2020', 'Kiểm toán không xác nhận được số dư khoảng 1,9 tỷ euro được cho là gửi ở các tài khoản ủy thác tại châu Á. Công ty thừa nhận số tiền này có thể không tồn tại và nộp đơn phá sản cuối tháng 6/2020.'],
      ['Sau đó', 'Braun bị bắt giữ và bị xét xử tại Munich từ cuối 2022; ông phủ nhận cáo buộc. Theo tin tháng 12/2026, công tố đề nghị 13 năm tù và phán quyết dự kiến vào tháng 1 (bài báo không nêu rõ năm). Marsalek bỏ trốn và vẫn bị truy nã; theo một cuộc điều tra báo chí, ông đang sống ở Moscow, thông tin này chưa được tòa án xác nhận.']
    ],
    note: 'Phán quyết hình sự chưa có, nên mục này được xếp "còn tranh cãi". Điều đã chắc chắn là công ty sụp đổ và khoản tiền không được xác nhận; trách nhiệm hình sự của từng người thì chờ tòa án.'
  },
  jpm: {
    hook: 'Ngân hàng lớn nhất nước Mỹ trả 920 triệu USD cho cáo buộc rằng các nhà giao dịch của họ đặt hàng nghìn lệnh mà không có ý định khớp.',
    parts: [
      ['Chuyện gì xảy ra', 'Theo hồ sơ của Bộ Tư pháp và CFTC, trong giai đoạn khoảng 2008 đến 2016, một số nhà giao dịch thuộc bộ phận kim loại quý và trái phiếu kho bạc của JPMorgan đặt các lệnh lớn rồi hủy trước khi khớp ("spoofing"), để tạo ấn tượng sai về cung cầu và đẩy giá theo hướng có lợi cho các lệnh thật của họ ở phía đối diện.'],
      ['Dàn xếp: 29/9/2020', 'JPMorgan đồng ý trả tổng cộng khoảng 920 triệu USD, bao gồm tiền phạt hình sự, bồi thường và hoàn trả lợi nhuận, kèm thỏa thuận hoãn truy tố. Đây là một trong những vụ phạt spoofing lớn nhất lịch sử.'],
      ['Ý nghĩa', 'Vụ việc chứng minh thao túng ngắn hạn là có thật ngay ở thị trường lớn và thanh khoản cao. Hồ sơ nói về hành vi của một số cá nhân và một ngân hàng trong một giai đoạn cụ thể. Nó không chứng minh một sự kìm giá có hệ thống kéo dài của giá vàng hay bạc.']
    ],
    note: 'Thỏa thuận có kèm sự thừa nhận sự thật trong hồ sơ của JPMorgan. Nguồn: thông cáo của Bộ Tư pháp Mỹ ngày 29/9/2020 và thông cáo CFTC số 8260-20.'
  },
  goldsupp: {
    hook: 'Nhiều người tin rằng giá vàng, bạc bị các ngân hàng lớn đè xuống một cách có hệ thống. Có một phần sự thật nhỏ, và một kết luận lớn chưa từng được chứng minh.',
    parts: [
      ['Điều có bằng chứng', 'Vụ JPMorgan năm 2020 cho thấy một số nhà giao dịch đã thao túng ngắn hạn thị trường kim loại quý bằng lệnh ảo. Đây là phán quyết dàn xếp chính thức.'],
      ['Điều chưa có bằng chứng', 'Luận điểm rằng các ngân hàng lớn phối hợp kìm giá vàng, bạc trong nhiều năm để bảo vệ đồng đô la hay hệ thống tài chính chưa được tòa án hay cơ quan quản lý nào xác lập. Một cuộc điều tra kéo dài nhiều năm của CFTC về thị trường bạc đã khép lại năm 2013 mà không có hành động xử phạt, theo thông tin đã công bố.']
    ],
    note: 'Nguồn công khai về mục này mỏng, nên câu chuyện được giữ ngắn. Đây là giả thuyết, được ghi để người đọc biết nó tồn tại và biết cách kiểm chứng.'
  },
  flc: {
    hook: 'Từ một doanh nghiệp bất động sản, du lịch và hàng không, nhóm cổ phiếu FLC từng là "hàng nóng" của hàng triệu tài khoản nhà đầu tư cá nhân Việt Nam.',
    parts: [
      ['Nhân vật và bối cảnh', 'Trịnh Văn Quyết là người sáng lập và chủ tịch Tập đoàn FLC. Nhóm cổ phiếu FLC và các mã liên quan là tâm điểm thanh khoản của thị trường Việt Nam giai đoạn 2021 đến đầu 2022.'],
      ['Hai cáo buộc', 'Theo thông tin xét xử, vụ án gồm hai phần: (1) lừa đảo chiếm đoạt tài sản giai đoạn 2014 đến 2016, trong đó vốn điều lệ của Công ty Xây dựng FLC Faros được nâng khống từ 1,5 tỷ lên 4.300 tỷ đồng, rồi chỉ đạo bán cổ phần khi niêm yết, chiếm đoạt khoảng 3.600 tỷ đồng của nhà đầu tư; (2) thao túng thị trường chứng khoán với 5 mã nhóm FLC giai đoạn 2017 đến 2022, gây thiệt hại hơn 700 tỷ đồng cho nhà đầu tư.'],
      ['Bắt giữ và xét xử', 'Ông Quyết bị bắt tháng 3/2022, và nhóm cổ phiếu FLC bị bán tháo mạnh sau đó. Tháng 8/2024 tòa sơ thẩm tuyên ông 21 năm tù tổng cộng (18 năm về lừa đảo và 3 năm về thao túng).'],
      ['Phúc thẩm', 'Ngày 26/6/2025, TAND cấp cao tại Hà Nội giảm án còn 7 năm tù về lừa đảo và phạt 4 tỷ đồng về thao túng thị trường chứng khoán. Lý do tòa nêu gồm việc bị cáo đã nộp đủ hơn 1.886 tỷ đồng khắc phục hậu quả, nhiều bị hại và tổ chức xin giảm nhẹ, bị cáo thành khẩn và có bệnh lý.']
    ],
    note: 'Nguồn là báo chí đưa tin theo bản án; chi tiết đầy đủ có trong bản án chính thức. Lưu ý: bản án đã thay đổi đáng kể từ sơ thẩm sang phúc thẩm, nên nên dùng số liệu phúc thẩm.'
  },
  vtp: {
    hook: 'Vụ án kinh tế lớn nhất lịch sử Việt Nam: một ngân hàng bị chi phối, hàng nghìn khoản vay, và hơn ba mươi lăm nghìn trái chủ mất tiền.',
    parts: [
      ['Nhân vật và bối cảnh', 'Trương Mỹ Lan là Chủ tịch Tập đoàn Vạn Thịnh Phát, một tập đoàn bất động sản lớn ở TP.HCM. Theo bản án, bà nắm phần lớn cổ phần của Ngân hàng TMCP Sài Gòn (SCB) và dùng ngân hàng này để rút vốn cho các công ty trong hệ sinh thái của mình.'],
      ['Cơ chế được tòa xác nhận', 'Theo báo cáo về bản án sơ thẩm, trong 10 năm kiểm soát SCB, nhóm của bà giải ngân hơn 2.500 khoản vay cho các công ty thuộc hệ sinh thái Vạn Thịnh Phát; tính đến tháng 10/2022 còn khoảng 1.300 khoản dư nợ với tổng gốc và lãi khoảng 677.000 tỷ đồng. Cáo trạng nêu số tiền bị chiếm đoạt khoảng 304.096 tỷ đồng.'],
      ['Bước ngoặt: tháng 10/2022', 'Bà Lan bị bắt tháng 10/2022. Cùng thời điểm, SCB đối mặt làn sóng rút tiền gửi và được đặt dưới sự kiểm soát đặc biệt của Ngân hàng Nhà nước.'],
      ['Các bản án', 'Tháng 4/2024, giai đoạn 1: tử hình về tội tham ô tài sản, 20 năm về hối lộ và 20 năm về vi phạm quy định cho vay, tổng hợp là tử hình. Ngày 17/10/2024, giai đoạn 2: chung thân về lừa đảo chiếm đoạt tài sản hơn 30.000 tỷ đồng của 35.824 trái chủ, cùng án về rửa tiền và vận chuyển trái phép tiền tệ. Tháng 12/2024 tòa phúc thẩm giữ mức tử hình cho giai đoạn 1; từ 1/7/2025, do luật mới bỏ tử hình với tội tham ô, báo chí cho biết bà chấp hành án chung thân.']
    ],
    note: 'Một số con số (như số tiền rửa tiền) khác nhau giữa các bài báo, nên đã không đưa vào. Các số liệu nêu trên khớp ít nhất một nguồn báo chí chính thống.'
  },
  jekyll: {
    hook: 'Tháng 11/1910, một nhóm ngân hàng và quan chức bí mật lên toa tàu riêng tới một đảo nghỉ dưỡng ở Georgia, và cuộc họp đó đặt nền móng cho Cục Dự trữ Liên bang Mỹ.',
    parts: [
      ['Sự kiện có thật', 'Cuộc họp ở đảo Jekyll có thật. Tham dự có Thượng nghị sĩ Nelson Aldrich và các nhân vật tài chính như Paul Warburg, Frank Vanderlip, Henry Davison. Việc họ đi kín đáo được chính Vanderlip hồi tưởng trong bài viết trên The Saturday Evening Post năm 1935.'],
      ['Hai cách diễn giải', 'G. Edward Griffin, trong "The Creature from Jekyll Island" (1994), cho rằng cuộc họp là sự dàn dựng của các chủ ngân hàng để lập một "cartel" lợi ích riêng. Đa số nhà kinh tế và sử gia không đồng ý: kế hoạch Aldrich không được Quốc hội thông qua, và Đạo luật Dự trữ Liên bang được ký ngày 23/12/1913 là sản phẩm của nhiều năm tranh luận chính trị công khai, với nhiều thay đổi so với đề xuất ban đầu.']
    ],
    note: 'Giữ mức "còn tranh cãi": sự kiện có thật, nhưng kết luận về ý đồ là quan điểm của một tác giả.'
  },
  elite: {
    hook: 'Ý tưởng rằng một nhóm nhỏ giới tinh hoa đứng sau mọi cuộc khủng hoảng có sức hấp dẫn lớn, vì nó biến sự hỗn loạn thành một câu chuyện có thủ phạm.',
    parts: [
      ['Vì sao hấp dẫn', 'Con người có xu hướng tìm quy luật và người chịu trách nhiệm cho các sự kiện lớn. Taleb gọi đó là "ngụy biện kể chuyện" (narrative fallacy): sau khi một sự kiện xảy ra, ta dựng một câu chuyện làm nó có vẻ đã dự đoán được.'],
      ['Điều có bằng chứng và điều chưa có', 'Có bằng chứng về nhiều vụ thao túng cụ thể (xem các mục đã được chứng minh trong tab này). Chưa có bằng chứng đáng tin rằng một nhóm duy nhất phối hợp gây ra các cuộc khủng hoảng lớn. Phần lớn khủng hoảng được giải thích tốt hơn bằng đòn bẩy, chính sách sai và hành vi bầy đàn.']
    ],
    note: 'Nguồn công khai kiểu "bằng chứng cho giả thuyết tổng quát" không tồn tại, nên mục này giữ ngắn. Đây là giả thuyết chưa chứng minh.'
  }
});
