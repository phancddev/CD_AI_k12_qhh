# Hồ sơ hai sự cố và trích đoạn pháp lý · Tiết 1

Tài liệu giả lập phục vụ dạy học Tiết 1 (`12.A1.1, 12.A1.2, 12.A1.3`). Mọi nhân vật, điểm số, nhật ký và sự cố dưới đây đều do nhóm biên soạn thiết kế cho mục đích sư phạm, không dùng dữ liệu cá nhân thật của học sinh hay giáo viên.

## 1. Hiện vật A — Sự cố đánh giá học tập (Trợ lý AI Ôn thi THPT)

- **Bối cảnh:** Một nhóm học sinh lớp 12 dựng nguyên mẫu **Trợ lý AI Ôn thi THPT** để hỗ trợ luyện viết bài luận. Nhóm cấu hình cho hệ thống tự chấm điểm và tự động gửi điểm kèm nhận xét trực tiếp vào nhóm phụ huynh mà không qua bước giáo viên xem trước.
- **Đối chiếu kết quả:**
  - **Đầu ra của Trợ lý AI:** **2,0 / 10 điểm** — Lý do tự động: *"Thiếu 4/5 từ khóa trong đáp án mẫu."*
  - **Đánh giá của Giáo viên bộ môn:** **8,5 / 10 điểm** — Nhận xét: *"Lập luận sắc bén, có dẫn chứng xác đáng, cách diễn đạt sáng tạo."*
- **Hậu quả và 3 chốt kiểm soát bị bỏ qua:** Điểm sai bị gửi thẳng tới phụ huynh, gây hoang mang và triệt tiêu tư duy sáng tạo vì bỏ qua chốt **04 · Kiểm thử** (chưa thử đủ bài luận sáng tạo), **05 · Triển khai** (thiếu cổng giáo viên phê duyệt trước khi gửi ra ngoài) và **06 · Giám sát** (không có nút dừng khẩn cấp và kênh khiếu nại).
- **Cảnh báo Bẫy tự động hóa (Automation Bias):** Ngay cả khi có bước giáo viên duyệt, nếu hệ thống chấm đúng 98/100 bài đầu tiên khiến người duyệt chủ quan bấm *"Duyệt tất cả"* mà không xem căn cứ, điểm kiểm soát sẽ trở thành hình thức và lỗi sai vẫn lọt qua.

## 2. Hiện vật B — Sự cố hệ thống tư vấn chọn ngành (Hồ sơ học sinh An)

An là nhân vật hư cấu. Bốn dấu vết `E1–E4` trong hồ sơ phiên tư vấn giả lập:

- **E1** · Màn hình đầu ghi *"Phòng tư vấn"* và *"Trao đổi với cố vấn"*. Không có dấu hiệu cho biết đây là AI.
- **E2** · Mục dữ liệu đầu vào ghi rõ mục đích tư vấn và hiển thị học bạ giả lập có điểm Tin học **6,0**. Bản đối chiếu gốc trong hồ sơ ghi **8,0**.
- **E3** · Đầu ra *"An không phù hợp ngành CNTT"*. Màn hình khóa mọi lựa chọn khác và không nêu lý do.
- **E4** · Không có nhật ký phiên hay người duyệt. Quầy tư vấn xác nhận chưa có đầu mối tiếp nhận yêu cầu sửa dữ liệu và rà soát kết quả.

**Phân vai chuẩn trong quy trình ra quyết định (`12.A1.2`):**
- **Hệ thống AI:** Tóm tắt các phương án ngành học từ dữ liệu đã được kiểm tra và cảnh báo khi thiếu dữ kiện.
- **Giáo viên cố vấn:** Đối chiếu điểm gốc (`8,0` vs `6,0`), hỏi thêm về sở thích và giải thích giới hạn của gợi ý AI.
- **Học sinh An:** Cân nhắc toàn bộ thông tin và **tự xác nhận nguyện vọng cuối cùng**.

**Mẫu một dòng Nhật ký hành động (Audit Log) chuẩn (`12.A1.3`):**
> `Phiên G01 | Thời điểm: 14:05 | Nguồn đầu vào: Học bạ v1 (Tin 6,0) | Gợi ý AI: Tạm giữ | Cố vấn rà soát: Đối chiếu bản gốc Tin 8,0 | Kết quả cuối: Mở khóa chỉnh sửa & An chọn ngành CNTT`

## 3. Ba thẻ trích đoạn pháp lý đối chiếu (`12.A1.3`)

### Thẻ 1 · Luật Trí tuệ nhân tạo (Luật số 134/2025/QH15)
- **Ngày hiệu lực:** `01/03/2026`.
- **Phạm vi áp dụng:** Nhà cung cấp hệ thống AI tương tác trực tiếp với con người thuộc phạm vi điều chỉnh của luật tại Việt Nam.
- **Trích đoạn chuẩn (Điều 11 khoản 1):** Bảo đảm hệ thống được thiết kế và vận hành để *"người sử dụng nhận biết khi đang tương tác với hệ thống"*, trừ trường hợp pháp luật có quy định khác. [Nguồn chính thức](https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/26/l134signed-176941401701024378539.pdf)

### Thẻ 2 · Luật Bảo vệ dữ liệu cá nhân (Luật số 91/2025/QH15)
- **Ngày hiệu lực:** `01/01/2026`.
- **Phạm vi áp dụng:** Chủ thể dữ liệu và bên xử lý dữ liệu cá nhân tại Việt Nam, gồm việc xử lý dữ liệu học tập gắn với danh tính một người.
- **Trích đoạn chuẩn (Điều 4 khoản 1 điểm a, c):** Chủ thể dữ liệu có quyền *"Được biết về hoạt động xử lý dữ liệu cá nhân"* và quyền xem, chỉnh sửa hoặc yêu cầu chỉnh sửa dữ liệu của mình theo quy định. [Nguồn chính thức](https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/6/45578/57730-1-2025971-97291-2025-qh15.pdf)

### Thẻ 3 · Quy định của Liên minh châu Âu về AI (EU AI Act · Regulation (EU) 2024/1689)
- **Ngày hiệu lực:** `01/08/2024` (văn bản); Điều 50 áp dụng từ `02/08/2026` theo Điều 113.
- **Phạm vi áp dụng:** Nhà cung cấp hệ thống AI tương tác trực tiếp với cá nhân thuộc phạm vi Điều 2 của Quy định (dùng để đối chiếu quốc tế trong lớp học Việt Nam).
- **Trích đoạn chuẩn (Điều 50 khoản 1, 5):** Bảo đảm người dùng *"are informed that they are interacting with an AI system"* rõ ràng, chậm nhất ở lần tương tác đầu tiên (trừ khi đã rõ trong bối cảnh sử dụng). [Nguồn chính thức](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-50)

## 4. Bộ 6 thẻ rủi ro vòng đời `S1–S6` và Bảng 3 mô hình kiểm soát

| Mã | Giai đoạn | Tiêu đề ngắn | Tình huống rủi ro giả lập | Chủ thể chịu trách nhiệm | Hậu quả chính nếu bỏ qua |
| --- | --- | --- | --- | --- | --- |
| `S1` | 01 · Xác định mục tiêu | Đặt sai vai trò hệ thống | Nhóm đặt mục tiêu thay giáo viên chấm điểm chính thức thay vì hỗ trợ luyện tập. | Nhóm đề xuất và GV chủ nhiệm | Hệ thống bị giao quyền vượt phạm vi sư phạm. |
| `S2` | 02 · Dữ liệu | Đề ôn sai, thiếu cân bằng | Đưa vào kho đề cũ có đáp án sai hoặc thiếu bài viết đa dạng vùng miền. | GV bộ môn và người tạo dữ liệu | AI học sai ngay từ gốc, chấm thiếu công bằng. |
| `S3` | 03 · Huấn luyện | Chấm cứng theo từ khóa | Mô hình chỉ đếm từ khóa cứng, chấm trượt bài luận diễn đạt sáng tạo. | Người xây dựng mô hình và GV bộ môn | Đánh giá máy móc, triệt tiêu tư duy sáng tạo của HS. |
| `S4` | 04 · Kiểm thử | Thiếu thử nghiệm đa dạng | Chưa chạy thử trên bài viết khó trước khi mở cho cả khối sử dụng. | Người kiểm thử và GV phản biện | Sót lỗi chấm lệch các bài diễn đạt sáng tạo. |
| `S5` | 05 · Triển khai | Tự gửi điểm chưa duyệt | Hệ thống tự gửi điểm về phụ huynh khi giáo viên chưa kiểm tra. | Giáo viên phụ trách lớp | Gửi nhầm điểm về phụ huynh, gây bức xúc và hiểu lầm. |
| `S6` | 06 · Giám sát | Không tắt được khi lỗi | Nhiều học sinh báo điểm bất thường nhưng không có nút dừng khẩn cấp. | Người vận hành và Nhà trường | Lỗi lặp lại kéo dài mà không thể xử lý kịp. |

## 5. Tình huống vận dụng cuối tiết (Ca nóng 22h đêm) & Mở rộng `12.A1.MR1`

- **Ca nóng 22h đêm:** Lúc 22 giờ đêm trước hạn chốt đăng ký nguyện vọng, Chatbot tuyển sinh của trường báo điểm chuẩn năm trước là **21,5** (thực tế là **24,5**) do người cấu hình nạp nhầm tệp dữ liệu từ hai năm trước; đã có **300 thí sinh** nhận câu trả lời sai.
  - **Thứ tự xử lý:** (1) Quản trị viên/Ban tuyển sinh kích hoạt Kill-switch tạm ngưng chatbot ngay; (2) Rollback đăng đính chính kèm nguồn gốc và rà soát 300 lượt hỏi; (3) Thay đúng tệp dữ liệu, kiểm thử lại và thêm Checkpoint dữ liệu trước khi mở lại.
  - **Truy vết Audit Log:** Mã phiên bản tệp dữ liệu đầu vào, thời điểm cập nhật, các phiên bị ảnh hưởng và người đã phê duyệt triển khai.
- **Mở rộng tùy chọn `12.A1.MR1`:** Phân biệt Chatbot (chỉ trả lời theo lượt) – Workflow cố định (bước cứng) – **AI Agent** (tự chọn công cụ, có trạng thái và vòng lặp). Áp dụng 2 nguyên tắc cứng cho Agent: (1) chỉ cấp quyền đọc tối thiểu (`Read-only`); (2) đặt Cổng phê duyệt HITL ngay trước mọi hành động gây tác động ra bên ngoài (như ghi vào Lịch cá nhân, cấm xóa lịch hay gửi tin nhắn tự động).
