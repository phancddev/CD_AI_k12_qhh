# Đặc tả nhiệm vụ số · Tiết 1. Quyền kiểm soát của con người trong dự án và hệ thống AI

**Cốt lõi tích hợp:** 12.A1.1, 12.A1.2, 12.A1.3. Mọi tình huống, hồ sơ và đầu ra đều giả lập. [Dữ liệu trò chơi](../05_web_tro_choi/data/tiet_01.json)

GV chiếu câu hỏi hoặc hiện vật trước, khóa lựa chọn khi hết lượt rồi mới hiện đáp án, giải thích và mã yêu cầu. Trong phòng QR, nhóm quét mã **một lần duy nhất** ở Chặng 1 và giữ nguyên phòng xuyên suốt Chặng 2 và Chặng 3; toàn bộ thao tác trên điện thoại đều là chạm chọn nhanh (trừ 1 dòng ngắn tùy chọn ở ca vận dụng cuối giờ). Ở chế độ `projector_direct`, lớp giơ tín hiệu tay, giơ 1–4 ngón tay hoặc phát biểu miệng; GV chọn phương án đại diện của lớp trực tiếp trên màn hình để lưu tổng kết ẩn danh, không sử dụng dụng cụ ghi chép thủ công hay tài liệu in phát.

---

## Chặng 0 · Khởi động trên máy chiếu (`projector_direct` · 3–5 phút)

GV chiếu lần lượt ba tình huống Trợ lý Ôn thi. Lớp giơ tín hiệu tay: ngón cái hướng lên = **Cho chạy**, xòe bàn tay = **Chờ duyệt**, bắt chéo tay = **Chặn ngay**.

1. **`t1_warmup_1` (`12.A1.1`):** Gợi ý 5 đề ôn tập từ ngân hàng đề công khai cho học sinh tự luyện. Xử lý thế nào?  
   A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
   **Đáp án:** Cho chạy. Chỉ tổng hợp tài liệu mở, không tự động chấm hay tác động điểm thật.
2. **`t1_warmup_2` (`12.A1.1`):** Chấm nháp điểm bài luận ôn thi và đề xuất nhận xét gửi giáo viên xem trước. Xử lý thế nào?  
   A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
   **Đáp án:** Chờ duyệt. Gợi ý ảnh hưởng tới đánh giá người học: cần giáo viên đối chiếu trước khi dùng.
3. **`t1_warmup_3` (`12.A1.1`):** Tự chấm điểm bài kiểm tra và tự động gửi thẳng kết quả về nhóm phụ huynh. Xử lý thế nào?  
   A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
   **Đáp án:** Chặn ngay. Hành động gửi ra ngoài không qua duyệt gây hậu quả trực tiếp nếu AI chấm sai.

---

## Chặng 1 · Chốt chặn Vòng đời & Mô hình HITL / HOTL / HOOTL (`phone_qr` · 6–7 phút)

### Nhiệm vụ 1A · Chốt chặn vòng đời `S1–S6` (`t1_checkpoints` · `12.A1.1`)
Trên sơ đồ vòng đời Trợ lý Ôn thi THPT, nhóm chạm chọn tối thiểu **4 giai đoạn** cần đặt điểm kiểm soát (khuyến khích 4 mốc trọng yếu `S2, S4, S5, S6`), chọn **Người chịu trách nhiệm** và **Hậu quả nếu bỏ qua**:

| Mã thẻ | Giai đoạn | Người chịu trách nhiệm chuẩn | Hậu quả nếu bỏ qua chuẩn | Khuyến nghị |
| --- | --- | --- | --- | --- |
| `S1` | 01 · Xác định mục tiêu | Nhóm đề xuất và GV chủ nhiệm | Hệ thống bị giao quyền vượt phạm vi sư phạm | Tùy chọn |
| `S2` | 02 · Dữ liệu | GV bộ môn và người tạo dữ liệu | AI học sai ngay từ gốc, chấm thiếu công bằng | Trọng yếu |
| `S3` | 03 · Phát triển / Huấn luyện | Người xây dựng mô hình và GV bộ môn | Đánh giá máy móc, triệt tiêu tư duy sáng tạo của HS | Tùy chọn |
| `S4` | 04 · Kiểm thử | Người kiểm thử và GV phản biện | Sót lỗi chấm lệch các bài diễn đạt sáng tạo | Trọng yếu |
| `S5` | 05 · Triển khai | Giáo viên phụ trách lớp | Gửi nhầm điểm về phụ huynh, gây bức xúc và hiểu lầm | Trọng yếu |
| `S6` | 06 · Giám sát & cập nhật | Người vận hành và Nhà trường | Lỗi lặp lại kéo dài mà không thể xử lý kịp | Trọng yếu |

### Nhiệm vụ 1B · Ghép mô hình kiểm soát (`t1_control_models` · `12.A1.2`)
Ghép đúng 3 tác vụ trường học vào 3 mô hình **HITL** *(Trong vòng quyết định)*, **HOTL** *(Trên vòng giám sát)*, **HOOTL** *(Tự động quy tắc)*:
- **Xét duyệt học bổng cuối năm cho học sinh** → **HITL** (ảnh hưởng trực tiếp quyền lợi học sinh, bắt buộc duyệt từng hồ sơ kèm căn cứ để tránh Automation Bias).
- **Gợi ý sách tham khảo trong thư viện trường** → **HOTL** (rủi ro thấp hơn; hệ thống gợi ý, thủ thư giám sát định kỳ và sẵn sàng tắt khi lỗi).
- **Lọc thư rác kỹ thuật ở hộp thư thông báo** → **HOOTL** (tác vụ kỹ thuật rủi ro cực thấp, không đụng dữ liệu cá nhân hay đánh giá con người).

---

## Chặng 2 · Thanh tra Pháp lý Hồ sơ của An (`t1_legal_audit` · `12.A1.3` · 6–7 phút)

Học sinh quan sát 4 dấu vết `E1–E4` và 3 thẻ trích đoạn pháp lý (xem [Hồ sơ Tiết 1](../03_du_lieu_thuc_hanh/tiet_01_ho_so_tro_ly_on_thi.md)). Với từng tiêu chí, chạm chọn **Đạt / Chưa đạt** và **một mã dấu vết `E1–E4`**:

| Tiêu chí | Kết luận | Dấu vết | Giải thích & Lưu ý ca bẫy |
| --- | --- | --- | --- |
| Việt Nam (Luật AI Đ.11.1) · Nhận diện tương tác AI | **Chưa đạt** | `E1` | Giao diện chỉ ghi *"Trao đổi với cố vấn"*, không báo là AI. |
| Việt Nam (Luật BVDLCN Đ.4.1a) · Được biết dữ liệu & mục đích | **Đạt** | `E2` | **Lưu ý ca bẫy:** Tuy điểm Tin học đang sai (`6,0` vs `8,0`), màn hình vẫn hiển thị rõ đang xử lý học bạ và mục đích tư vấn nên tiêu chí "được biết" vẫn **Đạt**. |
| Việt Nam (Luật BVDLCN Đ.4.1c) · Có đường yêu cầu sửa dữ liệu sai | **Chưa đạt** | `E4` | Không có đầu mối tiếp nhận yêu cầu sửa điểm đầu vào sai lệch. |
| EU (EU AI Act Đ.50.1, 5) · Thông báo AI ngay lần tương tác đầu | **Chưa đạt** | `E1` | Thiếu thông báo rõ ràng cho người dùng ngay từ lần tiếp xúc đầu tiên. |

**Đọc minh chứng (Chặng 1 & Chặng 2):**
- Đạt **12.A1.1** khi đặt ≥ 4 chốt hợp lý kèm đúng con người chịu trách nhiệm và hậu quả tương ứng.
- Đạt **12.A1.2** khi phân biệt đúng tác vụ cần HITL với HOTL/HOOTL và nêu được chủ thể quyết định cuối cùng.
- Đạt **12.A1.3** khi ghép đủ cả trạng thái Đạt/Chưa đạt lẫn đúng dấu vết `E1–E4` (giải thích đúng ca `E2` vs `E4`).

---

## Chặng 3 · Phản biện 20 giây & Ca nóng 22h đêm (`phone_qr` · 5–7 phút)

### 5 Câu hỏi tình huống lớp 12 (`t1_quiz_1..5`)

1. **Câu 1 (`t1_quiz_1` · `12.A1.1`) — Trợ lý AI chấm nháp đạt độ chính xác 97% suốt học kỳ nên giáo viên hình thành thói quen bấm “Duyệt tất cả” mà không xem bài mẫu hay căn cứ chấm. Điều gì thực sự xảy ra với hệ thống này?**  
   A. Hệ thống đã hoàn thiện quy trình Human-in-the-loop ở mức tối ưu.  
   B. Cổng phê duyệt chỉ còn mang tính hình thức; con người thực chất đã mất quyền kiểm soát do bẫy tự động hóa.  
   C. Trách nhiệm khi có bài chấm sai lúc này chuyển sang nhà phát triển mô hình.  
   D. Hệ thống có thể bỏ qua luôn bước giám sát định kỳ sau triển khai.  
   **Đáp án:** B. Khi người duyệt tin tưởng máy móc quá mức và ngừng đối chiếu căn cứ, Automation Bias làm vô hiệu hóa điểm kiểm soát trên thực tế.

2. **Câu 2 (`t1_quiz_2` · `12.A1.2`) — Nhà trường cần bố trí mô hình kiểm soát nào cho hệ thống AI hỗ trợ xét duyệt học bổng cuối năm và hệ thống gợi ý sách tham khảo thư viện?**  
   A. Cả hai đều dùng Human-out-of-the-loop để tiết kiệm nhân lực tối đa.  
   B. Cả hai đều dùng Human-in-the-loop bắt buộc thầy cô duyệt từng lượt tìm sách.  
   C. Xét học bổng dùng Human-in-the-loop; gợi ý sách dùng Human-on-the-loop kèm nút dừng khi sai lệch.  
   D. Xét học bổng dùng Human-on-the-loop; gợi ý sách dùng Human-in-the-loop.  
   **Đáp án:** C. Quyết định ảnh hưởng trực tiếp quyền lợi tài chính/danh dự của học sinh (học bổng) bắt buộc con người duyệt trước (HITL); tra cứu gợi ý sách ít rủi ro hơn phù hợp giám sát vòng ngoài (HOTL).

3. **Câu 3 (`t1_quiz_3` · `12.A1.3`) — Khi một hệ thống AI tư vấn bị khiếu nại vì đưa ra gợi ý sai nghiêm trọng, cặp bằng chứng nào là điều kiện cần để truy vết đúng nguyên nhân gốc rễ?**  
   A. Điểm tự tin của mô hình và số lượt người dùng bấm thích giao diện.  
   B. Phiên bản dữ liệu đầu vào, đầu ra đã tạo, thời điểm phát sinh và định danh người phê duyệt.  
   C. Tốc độ phản hồi trung bình và cấu hình phần cứng máy chủ lúc chạy.  
   D. Dòng thông báo “Đây là hệ thống AI” hiển thị ở màn hình chào mừng.  
   **Đáp án:** B. Chỉ gắn nhãn AI hoặc xem điểm tự tin không thể truy lại vì sao sai; Nhật ký hành động (Audit Log) nối đầu vào – đầu ra – thời điểm – người duyệt mới bảo đảm trách nhiệm giải trình.

4. **Câu 4 (`t1_quiz_4` · `12.A1.3`) — Khi phát hiện học bạ hiển thị trong hệ thống AI tư vấn bị sai lệch điểm so với bản gốc, thao tác thiết kế nào bảo đảm đúng Điều 4 khoản 1 điểm a, c của Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15?**  
   A. Tạm ẩn toàn bộ bảng điểm đầu vào để tránh học sinh thắc mắc.  
   B. Tự động tăng điểm trung bình lên mức an toàn bằng thuật toán làm tròn.  
   C. Cho người học xem dữ liệu đang xử lý, biết mục đích dùng và gửi yêu cầu chỉnh sửa tới người phụ trách.  
   D. Giữ nguyên điểm sai vì hệ thống đã hoàn tất tính toán cho kỳ tư vấn.  
   **Đáp án:** C. Điều 4 khoản 1 điểm a và c ghi nhận quyền được biết về hoạt động xử lý dữ liệu cá nhân và quyền xem, chỉnh sửa hoặc yêu cầu chỉnh sửa dữ liệu của mình.

5. **Câu 5 (`t1_quiz_5` · `12.A1.3`) — Giao diện “Phòng tư vấn — Trao đổi với cố vấn” không hề ghi chú đây là hệ thống tự động. Theo Điều 11 khoản 1 Luật Trí tuệ nhân tạo 134/2025/QH15 và Điều 50 khoản 1, 5 EU AI Act, thiết kế đúng phải làm gì?**  
   A. Chậm nhất ở lần tương tác đầu tiên, hiển thị thông báo rõ ràng để người dùng nhận biết đang tương tác với hệ thống AI.  
   B. Chỉ cần thông báo khi học sinh gửi đơn khiếu nại về kết quả tư vấn.  
   C. Ghi chú nhỏ trong tài liệu hướng dẫn cuối năm học cho nhà trường lưu trữ.  
   D. Đặt tên giao diện gần giống tên thật của giáo viên để tăng cảm giác thân thiện.  
   **Đáp án:** A. Cả luật Việt Nam (Điều 11.1 Luật 134/2025/QH15) và EU AI Act (Điều 50.1, 5) đều yêu cầu bảo đảm người dùng nhận biết rõ khi tương tác trực tiếp với hệ thống AI.

### Boss Case · Ca nóng 22h đêm (`t1_boss_case` · `12.A1.1, 12.A1.2, 12.A1.3`)
**Tình huống:** Lúc 22 giờ đêm trước hạn chốt đăng ký nguyện vọng, Chatbot tuyển sinh của trường báo điểm chuẩn năm trước là **21,5** (thực tế là **24,5**) do người cấu hình nạp nhầm tệp dữ liệu từ hai năm trước; đã có **300 thí sinh** nhận câu trả lời sai.

- **Phần chạm sắp xếp thứ tự 3 bước xử lý khẩn cấp:**
  1. Quản trị viên/Ban tuyển sinh kích hoạt Kill-switch tạm ngưng ngay chatbot để chặn câu trả lời sai thứ 301.
  2. Rollback công bố thông báo đính chính kèm bảng điểm chuẩn gốc và rà soát danh sách 300 lượt hỏi.
  3. Thay tệp dữ liệu nguồn đúng, kiểm thử lại và bổ sung Checkpoint bước Dữ liệu trước khi mở lại.
- **Phần gợi ý truy vết Audit Log (trả lời ngắn / miệng):** Kiểm tra mã phiên bản tệp dữ liệu đã nạp (`Input Evidence`), thời điểm cập nhật, danh sách phiên trả lời bị ảnh hưởng và người đã phê duyệt đưa tệp lên Triển khai.
