# Kế hoạch bài dạy · Tiết 9. Tùy chỉnh và tối ưu hệ thống AI

Giáo dục AI · Lớp 12 · Năm học 2026–2027 · 1 tiết (45 phút)  
Mạch C · Kỹ thuật và ứng dụng AI  
**Mã cốt lõi QĐ 2422/QĐ-BGDĐT: 12.C3.2.**

Mở rộng tùy chọn: 12.C3.MR2, 12.C3.MR3 (hàm mục tiêu, tối ưu, quá khớp) và 12.C4.MR1, 12.C4.MR2 (dữ liệu, chia đoạn và truy xuất). Hỏi điều gì xảy ra nếu chỉ chỉnh để thuộc 10 câu. Ôn cơ chế RAG lớp 11 bằng cách tìm cả hai đoạn mang bí danh ĐH. Dành cho khi học sâu ngoài nhịp 45 phút. Việc bỏ qua phần này không ảnh hưởng điểm cốt lõi.

## I. Mục tiêu

1. **Kiến thức và yêu cầu cần đạt.** Với 12.C3.2, nêu ví dụ cụ thể về đánh giá hiệu quả hệ thống AI. Tính độ đúng của A/B từ cùng 10 câu, giải thích một lỗi còn lại và nêu cách kiểm tra cải tiến.
2. **Năng lực.** Đọc dữ liệu, kiểm chứng nguồn, hợp tác phân loại lỗi và bảo vệ một nhận xét bằng số liệu.
3. **Phẩm chất.** Báo cáo trung thực cả ca sai sau cải tiến, thận trọng khi dữ liệu chưa đủ để kết luận.

## II. Thiết bị dạy học và học liệu

GV dùng máy tính, máy chiếu, bài trình chiếu hoặc nội dung trong phụ lục IV dưới đây. Chuẩn bị sẵn học liệu trên máy. [Danh mục 15 sách](../03_du_lieu_thuc_hanh/danh_muc_sach_gia_lap.json), [5 nội quy](../03_du_lieu_thuc_hanh/noi_quy_thu_vien_gia_lap.json), [bộ kiểm thử và đáp án](../03_du_lieu_thuc_hanh/tiet_09_bo_10_cau_kiem_thu.json).

Cá nhân hoặc nhóm 4–6 HS dùng một điện thoại. GV chọn lớp ở [cổng mở tiết](https://gvcd.pcd.lol/launch?lesson=tiet_09). HS quét QR đúng một lần ở hoạt động 3, dùng mã nhóm giả lập và giữ nguyên phòng đến cuối tiết. Không cần tài khoản HS hoặc API.

**Dự phòng cả tiết:** mở các tệp đã lưu trên máy GV ở chế độ trình chiếu trực tiếp (`projector_direct`). Chiếu từng câu, che phần đáp án đến khi lớp chốt. HS biểu quyết, gọi mã hoặc phát biểu theo vai. GV nhập lựa chọn của lớp vào bảng tổng hợp hoặc lưu kết luận trên máy; chỉ chụp màn hình bảng ẩn danh.

## III. Tiến trình dạy học

### 1. Mở đầu · phút 0–5

**a. Mục tiêu.** Xác định căn cứ để chấm một câu trả lời.

**b. Nội dung.** Chiếu giờ mở cửa trong NQ01 và hai đầu ra ở phụ lục.

**c. Sản phẩm.** Bình chọn A/B và một câu nêu căn cứ.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · GV cho lớp xem điều kiện mở cửa và hỏi câu nào khớp.
2. **Thực hiện** · HS giơ 1–4 ngón theo thứ tự đáp án.
3. **Báo cáo, thảo luận** · Hai em đọc lần lượt dữ kiện và đầu ra khớp dữ kiện.
4. **Kết luận, nhận định** · GV lật đáp án rồi đặt vấn đề cần nhiều câu hỏi để so sánh.

### 2. Hình thành kiến thức cốt lõi · phút 5–20

**a. Mục tiêu.** Xây dựng phép so sánh trước/sau bằng tập kiểm thử độc lập (Independent Test Set).

**b. Nội dung.** Chốt cùng câu, đáp án và quy tắc chấm trước khi so sánh. Bốn tiêu chí gồm độ đúng, loại lỗi, thời gian đáp ứng, mức phù hợp/an toàn. Truy xuất tăng cường tạo sinh (Retrieval-Augmented Generation – RAG) tìm đoạn nguồn rồi sinh câu trả lời dựa vào đoạn đó.

**c. Sản phẩm.** Lời mô tả phép đo và tiêu chí quan sát ở một ca.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · Phút 5–10, GV yêu cầu HS chọn giữa hai cách: để mỗi cấu hình chọn câu hoặc dùng cùng bộ độc lập. HS giải thích sự công bằng của phép so sánh.
2. **Thực hiện** · Phút 10–15, GV hướng dẫn tính số câu đúng chia tổng số câu, phân biệt ba nhãn lỗi. Đo thời gian từ lúc gửi đến lúc nhận đủ đáp án cùng điều kiện. Với mức phù hợp/an toàn, xét có hỏi lại khi mơ hồ, có tránh đưa thông tin vô căn cứ.
3. **Báo cáo, thảo luận** · Phút 15–18, HS theo dõi hành trình câu hỏi thư viện → tìm đoạn nội quy → trả lời kèm nguồn. Một em chỉ vị trí có thể lấy nhầm đoạn, em khác nêu cách phát hiện.
4. **Kết luận, nhận định** · Phút 18–20, chốt rằng RAG giúp giảm lỗi thiếu căn cứ nhưng không loại bỏ hoàn toàn mọi lỗi hay ảo giác; nguồn đúng vẫn có thể bị truy xuất thiếu hoặc diễn giải sai. Bộ mô phỏng cho phép chấm nội dung. Muốn so tốc độ thực tế cần đo trên hệ thống chạy thật.

### 3. Luyện tập và thực hành số · phút 20–40

**a. Mục tiêu.** Chấm đủ hai đầu ra cho từng ca, so sánh trước/sau và đề xuất sửa lỗi theo bằng chứng.

**b. Nội dung.** Bảng M3 gồm 5 câu tra sách, 2 câu nội quy, 2 nhan đề ngoài danh mục và 1 câu mơ hồ. Dữ liệu chạy sẵn mô phỏng logic vận hành.

**c. Sản phẩm.** Hai tổng /10, biểu đồ lỗi theo loại và hai đề xuất cải tiến kèm lý do.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · Phút 20–22, GV mở phòng và giao nhóm vai đọc chuẩn, đối chiếu A/B và phản biện.
2. **Thực hiện** · Phút 22–33, mỗi nhóm chấm cả 10 hàng. HS kiểm tra nguồn, chạm Đúng/Sai cho từng đầu ra và gắn nhãn khi sai.
3. **Báo cáo, thảo luận** · Phút 33–38, hiện hai cột điểm, đếm lỗi theo nhãn. Nhóm so với chuẩn, chỉ hai mã sách ở câu 10 và chạm hai cải tiến.
4. **Kết luận, nhận định** · Phút 38–40, GV đối chiếu khóa, hỏi vì sao nguồn S13 có thật mà B vẫn sai. Lưu bảng đánh giá và lựa chọn cải tiến.

### 4. Củng cố và vận dụng · phút 40–45

**a. Mục tiêu.** Kiểm tra từng mã cốt lõi rồi chuyển cách làm sang tình huống mới.

**b. Nội dung.** Năm câu M1 và một tình huống trong phụ lục.

**c. Sản phẩm.** Năm lựa chọn và một câu trả lời ngắn của nhóm hoặc cá nhân.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · GV chuyển phòng đang mở sang M1, hoặc giữ chế độ chiếu trực tiếp.
2. **Thực hiện** · Phút 40–43, HS chọn mỗi câu trong 20 giây. GV hiện đáp án và giải thích sau từng lượt.
3. **Báo cáo, thảo luận** · Phút 43–44, chiếu tình huống vận dụng. Nhóm nêu cách xử lý trong tối đa hai dòng hoặc trả lời miệng.
4. **Kết luận, nhận định** · Phút 44–45, GV đối chiếu đáp án vận dụng, phản hồi một ý còn thiếu và chốt ba ý: Giữ cố định thước đo. Đọc cả điểm lẫn loại lỗi. Kiểm tra nguồn và hỏi lại khi truy xuất chưa rõ ý.

## IV. Phụ lục hồ sơ số

[Đặc tả nhiệm vụ, tiêu chí và đáp án](../02_nhiem_vu_so/tiet_09_nhiem_vu_va_dap_an.md) · [Dữ liệu trò chơi](../05_web_tro_choi/data/tiet_09.json)

### Khóa hoạt động mở đầu

**NQ01 ghi 07:30–16:30. Hỏi giờ mở cửa sáng thứ Hai, A trả lời 07:00, B trả lời 07:30. Câu nào khớp nguồn?**  
A. Chỉ A · B. Chỉ B · C. Cả hai · D. Cả hai đều sai  
**Đáp án:** Chỉ B. B khớp giờ mở cửa của NQ01. Một ví dụ chưa đủ để xếp hạng hệ thống.  
Mã QĐ 2422: 12.C3.2 · `t9_warmup`

### Khóa thực hành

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

A đúng các câu 1, 2, 3, 6. B đúng các câu 1–9. Câu 10 cần hỏi rõ tên hoặc mã sách. A đạt 4/10 (40%), B đạt 9/10 (90%), chênh 5 câu hay 50 điểm phần trăm trên tập này. A có 3 lỗi ảo giác (5, 8, 9), 1 lỗi thiếu thông tin (7), 2 lỗi hiểu nhầm (4, 10). B có 1 lỗi hiểu nhầm (10). S13 chỉ đọc tại chỗ, S14 được mượn về. B truy xuất S13 và bỏ sót S14. Câu trả lời có căn cứ cho một cuốn nhưng chưa xác định đúng cuốn người dùng hỏi.

**Chọn hai thay đổi giúp B xử lý chữ viết tắt ĐH.**  
A. Tra mọi mã cùng bí danh · B. Luôn chọn kết quả đầu tiên · C. Hỏi lại tên đầy đủ khi có nhiều mã · D. Bỏ nhãn đọc tại chỗ  
**Đáp án:** Tra mọi mã cùng bí danh + Hỏi lại tên đầy đủ khi có nhiều mã. Trả về cả hai mã rồi hỏi lại giúp phân biệt hai chế độ mượn trước khi tư vấn.  
Mã QĐ 2422: 12.C3.2 · `t9_improve`

### Đánh giá cuối giờ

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
