# Đặc tả nhiệm vụ số · Tiết 2. Con người trong hệ thống AI

**Cốt lõi:** 12.A1.2, 12.A1.3. Dữ liệu và đầu ra đều giả lập. [Dữ liệu trò chơi](../05_web_tro_choi/data/tiet_02.json)

GV chiếu câu hỏi trước, khóa lựa chọn khi hết lượt rồi mới hiện đáp án, giải thích và mã yêu cầu. Trong phòng QR, nhóm chạm chọn hoặc nhập tối đa hai dòng. Ở chế độ `projector_direct`, lớp giơ ngón tay theo thứ tự lựa chọn, đọc mã bằng chứng hoặc trả lời miệng. GV nhập kết quả đại diện trên màn hình. Cuối giờ lưu bảng nhóm ẩn danh hoặc ảnh bảng tổng kết chỉ chứa mã nhóm.

**HĐ1 · 5 phút.** GV chiếu lần lượt ba cổng quyết định. Ngón cái hướng lên là cho chạy, xòe tay là chờ duyệt, bắt chéo tay là chặn. Hỏi ai có thể đổi hoặc dừng thao tác.

**Màn hình chỉ tổng hợp ba ngành từ mô tả công khai để An đọc. Xử lý thế nào?**  
A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
**Đáp án:** Cho chạy. Có thể hiển thị bản tổng hợp để tham khảo.  
Mã QĐ 2422: 12.A1.2 · `t2_warmup_1`

**Một gợi ý dựa trên điểm đang tranh chấp sắp được gửi cho An. Xử lý thế nào?**  
A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
**Đáp án:** Chờ duyệt. Cố vấn cần đối chiếu dữ liệu trước khi dùng gợi ý.  
Mã QĐ 2422: 12.A1.2 · `t2_warmup_2`

**Nút tự động gửi nguyện vọng và khóa mọi lựa chọn của An. Xử lý thế nào?**  
A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
**Đáp án:** Chặn ngay. Chặn thao tác có tác động và trả quyền xác nhận cho An.  
Mã QĐ 2422: 12.A1.2 · `t2_warmup_3`

**HĐ3 · 20 phút.** Trong 8 phút đầu, chiếu E1–E4, phân ba vai và cho diễn trong 2 phút. Lớp chỉ điểm quyết định bị tước khỏi An. Trong 12 phút sau, quét QR một lần, ghép ba vai, rồi đánh dấu từng tiêu chí và một mã E kèm theo. Cho phép sửa trước khi GV khóa lượt. Chiếu hai bảng tổng hợp, yêu cầu nhóm giải thích một ô khác đa số.

[Hồ sơ An và hai thẻ luật](../03_du_lieu_thuc_hanh/tiet_02_ho_so_va_trich_doan_luat.md)

### Bảng phân vai · 12.A1.2

Ghép mỗi việc với vai thực hiện trong hồ sơ của An. Các nút chọn là Hệ thống AI, GV cố vấn, An.

| Thao tác | Vai thực hiện |
| --- | --- |
| Tóm tắt các phương án từ dữ liệu đã được kiểm tra. | Hệ thống AI |
| Đối chiếu điểm, hỏi về sở thích và giải thích giới hạn. | GV cố vấn |
| Xác nhận nguyện vọng cuối cùng của An. | An |

Hệ thống tóm tắt, cố vấn rà soát, An xác nhận lựa chọn cuối cùng.

### Bảng đối chiếu · 12.A1.3

Với từng tiêu chí trên hai thẻ luật, chọn Đạt hoặc Chưa đạt rồi chọn một dấu vết E1–E4.

| Tiêu chí | Kết luận | Dấu vết | Lý do |
| --- | --- | --- | --- |
| Việt Nam · Nhận diện tương tác AI | Chưa đạt | E1 | Giao diện chỉ gợi liên tưởng tới cố vấn thật. |
| Việt Nam · Được biết dữ liệu nào đang được xử lý và mục đích trong hồ sơ | Đạt | E2 | Màn hình chỉ rõ học bạ và mục đích tư vấn. |
| Việt Nam · Có đường yêu cầu sửa điểm đầu vào | Chưa đạt | E4 | Quầy xác nhận chưa có nơi tiếp nhận yêu cầu sửa. |
| EU · Thông tin rõ về tương tác AI ngay lần đầu | Chưa đạt | E1 | Lần tiếp xúc đầu dễ gây nhầm lẫn và không có thông báo. |

Kết luận từng tiêu chí phải đi cùng dấu vết quan sát được trong hồ sơ.

**Đọc minh chứng.** Xác nhận 12.A1.2 khi nhóm ghép đúng ba vai và chỉ được ai chốt nguyện vọng. Với 12.A1.3, từng hàng cần cả trạng thái lẫn dấu vết. Mời nhóm sửa hàng sai bằng cách mở lại đúng thẻ luật. Chấp nhận bằng chứng tương đương khi nhóm giải thích hợp lý.

### HĐ4 · 5 phút trong cùng phòng

Ba phút đầu dành cho năm câu, mỗi câu 20 giây chọn và khoảng 15 giây xem giải thích. Hai phút cuối dành cho tình huống vận dụng. GV đối chiếu câu trả lời ngắn theo các ý trong đáp án, chấp nhận cách diễn đạt tương đương.

#### Câu 1

**Khi An chưa nói về sở thích, hệ thống có thể làm gì?**  
A. Khóa ngành ít phù hợp · B. Tóm tắt dữ kiện để An và cố vấn xem · C. Gửi nguyện vọng đã chốt · D. Thay An xác nhận  
**Đáp án:** Tóm tắt dữ kiện để An và cố vấn xem. Hệ thống hỗ trợ tổng hợp. An và cố vấn còn phải kiểm tra ngữ cảnh.  
Mã QĐ 2422: 12.A1.2 · `t2_quiz_1`

#### Câu 2

**Ai quyết định nguyện vọng cá nhân sau buổi tư vấn?**  
A. Nhóm thiết kế · B. Nhà cung cấp · C. GV cố vấn · D. An sau khi cân nhắc  
**Đáp án:** An sau khi cân nhắc. Cố vấn giúp rà soát căn cứ và hệ quả. An chọn nguyện vọng của mình.  
Mã QĐ 2422: 12.A1.2 · `t2_quiz_2`

#### Câu 3

**Dấu vết nào giúp truy lại một gợi ý sai?**  
A. Phiên bản đầu vào, đầu ra và người duyệt theo thời điểm · B. Số lượt thích · C. Màu nút đồng ý · D. Điểm tự tin duy nhất  
**Đáp án:** Phiên bản đầu vào, đầu ra và người duyệt theo thời điểm. Nhật ký nối một gợi ý với dữ liệu và bước duyệt cụ thể.  
Mã QĐ 2422: 12.A1.3 · `t2_quiz_3`

#### Câu 4

**Theo thẻ EU, với giao diện dễ bị hiểu là cố vấn thật, lúc nào cần báo tương tác AI?**  
A. Khi có khiếu nại · B. Cuối năm học · C. Chậm nhất ở lần tương tác đầu · D. Sau khi khóa nguyện vọng  
**Đáp án:** Chậm nhất ở lần tương tác đầu. Điều 50 khoản 1 và 5 yêu cầu người dùng nhận biết tương tác đúng lúc trong bối cảnh này.  
Mã QĐ 2422: 12.A1.3 · `t2_quiz_4`

#### Câu 5

**Học bạ hiển thị sai. Thao tác nào giúp thực hiện quyền trên thẻ Việt Nam?**  
A. Ẩn điểm đầu vào · B. Cho An xem và gửi yêu cầu sửa tới người phụ trách · C. Tăng điểm tự tin · D. Chỉ cho bấm đồng ý  
**Đáp án:** Cho An xem và gửi yêu cầu sửa tới người phụ trách. Điều 4 khoản 1 điểm c của Luật Bảo vệ dữ liệu cá nhân ghi nhận quyền xem, chỉnh sửa hoặc yêu cầu chỉnh sửa.  
Mã QĐ 2422: 12.A1.3 · `t2_quiz_5`

#### Tình huống vận dụng

**Camera báo An vắng dù An có mặt. Trước khi cập nhật chuyên cần, nhà trường cần làm gì và ai xác nhận?**  
**Đáp án tham chiếu:** Tạm giữ kết quả, cho An phản hồi, GV đối chiếu bằng chứng rồi xác nhận hoặc sửa. Lưu căn cứ và người duyệt để nhà trường rà soát.  
Mã QĐ 2422: 12.A1.2, 12.A1.3 · `t2_apply`
