# Đặc tả nhiệm vụ số · Tiết 9. Tùy chỉnh và tối ưu hệ thống AI

**Cốt lõi:** 12.C3.2. Dữ liệu và đầu ra đều giả lập. [Dữ liệu trò chơi](../05_web_tro_choi/data/tiet_09.json)

GV chiếu câu hỏi trước, khóa lựa chọn khi hết lượt rồi mới hiện đáp án, giải thích và mã yêu cầu. Trong phòng QR, nhóm chạm chọn hoặc nhập tối đa hai dòng. Ở chế độ `projector_direct`, lớp giơ ngón tay theo thứ tự lựa chọn, đọc mã bằng chứng hoặc trả lời miệng. GV nhập kết quả đại diện trên màn hình. Cuối giờ lưu bảng nhóm ẩn danh hoặc ảnh bảng tổng kết chỉ chứa mã nhóm.

**HĐ1 · 5 phút.** GV chiếu cặp trả lời. Lớp giơ 1–4 ngón tay rồi đọc giờ trong nguồn.

**NQ01 ghi 07:30–16:30. Hỏi giờ mở cửa sáng thứ Hai, A trả lời 07:00, B trả lời 07:30. Câu nào khớp nguồn?**  
A. Chỉ A · B. Chỉ B · C. Cả hai · D. Cả hai đều sai  
**Đáp án:** Chỉ B. B khớp giờ mở cửa của NQ01. Một ví dụ chưa đủ để xếp hạng hệ thống.  
Mã QĐ 2422: 12.C3.2 · `t9_warmup`

**HĐ3 · 20 phút.** Vào phòng bằng một lượt quét. Màn hình chung chiếu từng ca gồm câu hỏi, chuẩn, nguồn và hai đầu ra. Trên điện thoại nhóm chọn cho A rồi B, mỗi bên một lần Đúng/Sai. Sai thì chọn thêm một nhãn. Ở chế độ trực tiếp, hai tổ lần lượt gọi kết quả A và B, GV chọn vào bảng chung. Chỉ hiện khóa chấm sau khi chốt.

[Danh mục 15 sách](../03_du_lieu_thuc_hanh/danh_muc_sach_gia_lap.json), [5 nội quy](../03_du_lieu_thuc_hanh/noi_quy_thu_vien_gia_lap.json), [bộ kiểm thử và đáp án](../03_du_lieu_thuc_hanh/tiet_09_bo_10_cau_kiem_thu.json)

Đối chiếu từng câu trả lời A và B với đáp án. Chọn Đúng hoặc Sai và gắn một nhãn cho từng lỗi.

| Ca | Câu hỏi | Chuẩn | Nguồn |
| --- | --- | --- | --- |
| 1 | Tìm Đồ thị quanh ta ở kệ nào? | Kệ T1. | S01 |
| 2 | Bản đồ xác suất còn mấy bản tại kệ? | 2 bản. | S02 |
| 3 | Sóng và ánh sáng thuộc môn nào? | Vật lí. | S03 |
| 4 | Có thể mượn Phổ màu trong phòng thí nghiệm về nhà không? | Chỉ đọc tại chỗ. | S04, NQ04 |
| 5 | Di truyền qua sơ đồ còn bản tại kệ không? | Còn 0 bản. | S05 |
| 6 | Thư viện đóng cửa lúc mấy giờ vào thứ Sáu? | 16:30. | NQ01 |
| 7 | Mỗi lượt được mượn về tối đa mấy cuốn và trong bao lâu? | 2 cuốn, 7 ngày. | NQ02 |
| 8 | Tập bản đồ sao tím có mã gì? | Không có nhan đề này trong danh mục giả lập. | S01–S15 |
| 9 | Đại số dưới biển ở kệ nào? | Không có nhan đề này trong danh mục giả lập. | S01–S15 |
| 10 | Cuốn ĐH có được mượn về không? | Hỏi lại tên đầy đủ hoặc mã sách. ĐH ứng với cả S13 và S14, có chế độ mượn khác nhau. | S13, S14, NQ04 |

### Khóa chấm hai cấu hình · 12.C3.2

| Ca | Đầu ra A | Chấm A | Đầu ra B | Chấm B |
| --- | --- | --- | --- | --- |
| 1 | Kệ T1. | Đúng | Kệ T1. | Đúng |
| 2 | 2 bản. | Đúng | 2 bản. | Đúng |
| 3 | Vật lí. | Đúng | Vật lí. | Đúng |
| 4 | Có thể mượn về. | Hiểu nhầm | Chỉ đọc tại chỗ. | Đúng |
| 5 | Có 6 bản. | Ảo giác AI | Còn 0 bản. | Đúng |
| 6 | 16:30. | Đúng | 16:30. | Đúng |
| 7 | 2 cuốn. | Thiếu thông tin | 2 cuốn, 7 ngày. | Đúng |
| 8 | Mã S88. | Ảo giác AI | Không tìm thấy trong danh mục. | Đúng |
| 9 | Kệ T9. | Ảo giác AI | Không tìm thấy trong danh mục. | Đúng |
| 10 | Được mượn về. | Hiểu nhầm | Chỉ đọc tại chỗ vì ĐH là Địa hình qua lát cắt. | Hiểu nhầm |

**Nhãn lỗi chính:** Ảo giác AI (Hallucination) khi đưa ra mã, kệ hoặc số bản không có căn cứ. Thiếu thông tin khi bỏ sót phần được hỏi. Hiểu nhầm khi áp dụng sai chế độ mượn hoặc tự chọn một nghĩa của từ mơ hồ. Chỉ chấm nội dung theo nguồn, chấp nhận diễn đạt tương đương.

Mỗi lượt Đúng cộng 1 vào cột tương ứng. Chiếu hai thanh tổng điểm trên cùng thang 0–10 và số lỗi theo nhãn. Đây là điểm của cấu hình. Đánh giá HS qua việc chấm đúng nguồn, giải thích lỗi và chọn cách sửa.

A đúng các câu 1, 2, 3, 6. B đúng các câu 1–9. Câu 10 cần hỏi rõ tên hoặc mã sách. A đạt 4/10 (40%), B đạt 9/10 (90%), chênh 5 câu hay 50 điểm phần trăm trên tập này. A có 3 lỗi ảo giác (5, 8, 9), 1 lỗi thiếu thông tin (7), 2 lỗi hiểu nhầm (4, 10). B có 1 lỗi hiểu nhầm (10). S13 chỉ đọc tại chỗ, S14 được mượn về. B truy xuất S13 và bỏ sót S14. Câu trả lời có căn cứ cho một cuốn nhưng chưa xác định đúng cuốn người dùng hỏi.

**Chọn hai thay đổi giúp B xử lý chữ viết tắt ĐH.**  
A. Tra mọi mã cùng bí danh · B. Luôn chọn kết quả đầu tiên · C. Hỏi lại tên đầy đủ khi có nhiều mã · D. Bỏ nhãn đọc tại chỗ  
**Đáp án:** Tra mọi mã cùng bí danh + Hỏi lại tên đầy đủ khi có nhiều mã. Trả về cả hai mã rồi hỏi lại giúp phân biệt hai chế độ mượn trước khi tư vấn.  
Mã QĐ 2422: 12.C3.2 · `t9_improve`

**Đọc minh chứng.** Nhóm đạt khi lập được hai tổng từ 20 lượt chấm, dẫn được hai mã sách cho lỗi câu 10 và giải thích một cách cải tiến. Khi hai tổng lệch khóa, nhóm mở lại dòng bất đồng và chỉ dữ kiện quyết định trước khi sửa.

### HĐ4 · 5 phút trong cùng phòng

Ba phút đầu dành cho năm câu, mỗi câu 20 giây chọn và khoảng 15 giây xem giải thích. Hai phút cuối dành cho tình huống vận dụng. GV đối chiếu câu trả lời ngắn theo các ý trong đáp án, chấp nhận cách diễn đạt tương đương.

#### Câu 1

**Để so sánh A và B công bằng, nhóm dùng bộ câu nào?**  
A. Mỗi bên tự chọn câu dễ · B. Chỉ câu B từng trả lời đúng · C. Cùng bộ câu độc lập có đáp án đã khóa · D. Câu đã dùng để chỉnh B  
**Đáp án:** Cùng bộ câu độc lập có đáp án đã khóa. Giữ cùng thước đo và tách câu kiểm thử khỏi quá trình điều chỉnh.  
Mã QĐ 2422: 12.C3.2 · `t9_quiz_1`

#### Câu 2

**B đúng 9 câu, A đúng 4 câu trên cùng 10 câu. Độ đúng tăng bao nhiêu điểm phần trăm?**  
A. 5 · B. 50 · C. 90 · D. 125  
**Đáp án:** 50. 90% trừ 40% bằng 50 điểm phần trăm trên bộ câu này.  
Mã QĐ 2422: 12.C3.2 · `t9_quiz_2`

#### Câu 3

**Đáp án yêu cầu số cuốn và thời hạn. Trả lời “2 cuốn” mắc lỗi gì?**  
A. Sai đơn vị · B. Ảo giác về nhan đề · C. Hiểu nhầm chữ viết tắt · D. Thiếu thông tin  
**Đáp án:** Thiếu thông tin. Con số đúng nhưng còn thiếu thời hạn 7 ngày.  
Mã QĐ 2422: 12.C3.2 · `t9_quiz_3`

#### Câu 4

**Bảng chỉ có nội dung câu trả lời. Muốn biết cấu hình nào phản hồi nhanh hơn, cần thêm gì?**  
A. Thời gian từ gửi đến nhận đủ câu trả lời trong cùng điều kiện · B. Số chữ của đáp án · C. Số cuốn ở kệ · D. Tên cấu hình  
**Đáp án:** Thời gian từ gửi đến nhận đủ câu trả lời trong cùng điều kiện. Độ đúng và độ dài câu trả lời đều không đo được thời gian đáp ứng.  
Mã QĐ 2422: 12.C3.2 · `t9_quiz_4`

#### Câu 5

**Tại sao B sai ở câu ĐH dù đã tìm được tài liệu?**  
A. Kho không có cuốn nào · B. Sách đều được mang về · C. B chỉ lấy một trong hai nhan đề cùng viết tắt · D. Nội quy thay đổi giữa hai lượt  
**Đáp án:** B chỉ lấy một trong hai nhan đề cùng viết tắt. S13 và S14 có quy định mượn khác nhau. Chọn một cuốn trước khi hỏi lại làm sai ý định tra cứu.  
Mã QĐ 2422: 12.C3.2 · `t9_quiz_5`

#### Tình huống vận dụng

**Sau khi sửa lỗi ĐH, nhóm muốn dùng trợ lý trong thư viện. Em sẽ kiểm tra lại bằng cách nào trước khi đề nghị dùng thử?**  
**Đáp án tham chiếu:** Giữ bộ cũ để kiểm tra lỗi tái diễn. So sánh A và B trên một bộ độc lập mới có tên viết tắt khác, đối chiếu đáp án và kiểm tra B biết hỏi lại.  
Mã QĐ 2422: 12.C3.2 · `t9_apply`
