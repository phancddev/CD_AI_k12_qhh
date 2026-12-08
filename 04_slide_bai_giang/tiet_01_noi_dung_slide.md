# Quyền kiểm soát của con người trong dự án và hệ thống AI

## Slide 1 · Trang bìa
- **Tiêu đề chính:** Quyền kiểm soát của con người trong dự án và hệ thống AI
- **Phụ đề:** Tư duy lấy con người làm trung tâm: Từ vòng đời phát triển đến trách nhiệm giải trình
- **Gợi ý hình ảnh minh họa:** Hai lớp vòng tròn đồng tâm gắn kết giữa vòng đời xây dựng dự án AI (6 giai đoạn) và quy trình ra quyết định có con người giám sát, giải trình và giữ nút dừng khẩn cấp.
- **Thông điệp trang bìa:** Công nghệ gợi ý, dữ liệu hỗ trợ — con người luôn giữ quyền định hướng, quyết định và chịu trách nhiệm cuối cùng.

---

## Slide 2 · Hai sự cố thực tế mở vấn đề
- **Tình huống A — Sự cố đánh giá học tập (Trợ lý AI chấm bài luận):**
  - **Hiện vật đầu vào và đầu ra:** Học sinh viết một bài luận lập luận sắc bén, có dẫn chứng xác đáng. Giáo viên chấm **8,5/10**. Trợ lý AI chấm **2,0/10** với lý do tự động: *"Thiếu 4/5 từ khóa trong đáp án mẫu"*, sau đó tự động gửi thẳng điểm số kèm nhận xét này về nhóm phụ huynh mà không qua giáo viên xem trước.
  - **Hậu quả:** Gây hoang mang, tổn thương tâm lý học sinh và triệt tiêu tư duy sáng tạo vì đánh giá máy móc.
- **Tình huống B — Sự cố hệ thống tư vấn chọn ngành (Hồ sơ học sinh An):**
  - **Hiện vật đầu vào và đầu ra:** Hệ thống AI hiển thị giao diện *"Phòng tư vấn — Trao đổi với cố vấn"* nhưng không thông báo đây là máy. Hệ thống lấy nhầm điểm Tin học **6,0** (trong khi học bạ gốc của An là **8,0**), kết luận *"An không phù hợp ngành Công nghệ thông tin"*, khóa nút chọn ngành khác, không hiển thị lý do, không lưu nhật ký phiên và không có đầu mối tiếp nhận yêu cầu sửa điểm.
  - **Hậu quả:** Người học bị tước quyền lựa chọn và không có bằng chứng hay kênh để khiếu nại, sửa sai.
- **Câu hỏi dẫn nhập:** Sai lầm ở hai sự cố trên nằm ở thuật toán tính toán, hay nằm ở cách con người thiết kế quyền kiểm soát trong dự án và hệ thống AI?

---

## Slide 3 · Bản chất của Tính chủ động và Quyền kiểm soát của con người
- **Khái niệm nền tảng:** **Quyền kiểm soát của con người (Human Control & Oversight)** là năng lực và thẩm quyền bảo đảm con người luôn đứng ở vị trí trung tâm trong suốt vòng đời và quá trình vận hành của hệ thống AI, thể hiện qua 3 yếu tố bắt buộc:
  1. **Định hướng mục tiêu và ranh giới:** Con người quyết định hệ thống được làm gì, phục vụ ai và bị cấm làm gì trước khi xây dựng.
  2. **Giám sát và phê duyệt có căn cứ:** Con người kiểm tra chất lượng dữ liệu, kết quả thử nghiệm và xác nhận trước các tác động quan trọng.
  3. **Can thiệp, sửa đổi và dừng hệ thống:** Con người luôn giữ quyền ghi đè kết quả, điều chỉnh hoặc ngắt khẩn cấp hệ thống khi phát sinh sai lệch.
- **Nguyên tắc nền tảng về trách nhiệm:**
  - AI chỉ là **hệ thống tính toán dựa trên xác suất và dữ liệu**, **không phải chủ thể pháp lý hay chủ thể đạo đức**.
  - AI không thể tự "chịu trách nhiệm", "xin lỗi" hay "gánh hậu quả". Mọi trách nhiệm pháp lý và đạo đức luôn thuộc về con người và tổ chức thiết kế, phê duyệt và vận hành hệ thống.

---

## Slide 4 · Vòng đời dự án AI: Giai đoạn 1 đến 3 (Xây dựng nền móng)

| Giai đoạn | Công việc chính của dự án | Rủi ro đặc thù nếu thả nổi | Tiêu chí kiểm soát cụ thể của con người |
| --- | --- | --- | --- |
| **1. Xác định mục tiêu** | Xác định bài toán, đối tượng phục vụ, đầu vào/đầu ra và phạm vi cấm. | Tự ý giao cho AI thay con người ra quyết định mang tính phán xét (chấm điểm chính thức, loại hồ sơ). | **Phê duyệt phạm vi:** Chỉ định rõ AI dừng ở vai trò *hỗ trợ/gợi ý*; xác nhận danh sách hành vi bị cấm. |
| **2. Thu thập & xử lý dữ liệu** | Chọn nguồn dữ liệu huấn luyện/tra cứu, làm sạch lỗi, loại thông tin nhạy cảm. | Dữ liệu cũ sai đáp án, thiếu đa dạng (thiên lệch vùng miền, giới tính) hoặc lộ thông tin cá nhân. | **Kiểm duyệt dữ liệu:** 0 thông tin cá nhân chưa ẩn danh; đối chiếu đáp án chuẩn; kiểm tra độ cân bằng mẫu. |
| **3. Phát triển & huấn luyện** | Lựa chọn mô hình, thiết lập quy tắc hệ thống, phân quyền công cụ sử dụng. | Mô hình chấm cứng theo từ khóa, bỏ sót ý sáng tạo; cấp nhầm quyền tự gửi tin hoặc ghi/xóa dữ liệu. | **Kiểm soát thiết kế:** Áp dụng nguyên tắc *quyền tối thiểu* (chỉ đọc dữ liệu nguồn); cài ràng buộc trả lời có căn cứ. |

---

## Slide 5 · Vòng đời dự án AI: Giai đoạn 4 đến 6 (Thẩm định & Vận hành)

| Giai đoạn | Công việc chính của dự án | Rủi ro đặc thù nếu thả nổi | Tiêu chí kiểm soát cụ thể của con người |
| --- | --- | --- | --- |
| **4. Kiểm thử** | Chạy thử trên tập kiểm thử độc lập gồm cả tình huống biên, tình huống khó. | Chỉ thử vài câu dễ, bỏ sót lỗi ảo giác thông tin hoặc chấm sai bài viết sáng tạo. | **Nghiệm thu trước phát hành:** Đạt ngưỡng độ đúng tối thiểu; sai lệch điểm so với giáo viên nằm trong giới hạn cho phép (ví dụ ≤ ±1,0 điểm). |
| **5. Triển khai** | Đưa hệ thống vào môi trường thực tế, kết nối giao diện cho người dùng cuối. | Thiếu bước người duyệt trước khi kết quả tạo hiệu lực; người dùng không biết đang giao tiếp với AI. | **Cổng phê duyệt & minh bạch:** Bắt buộc giáo viên/người phụ trách duyệt đầu ra tác động lớn; gắn nhãn nhận diện AI rõ ràng. |
| **6. Giám sát & cập nhật** | Theo dõi nhật ký vận hành, tiếp nhận phản ánh lỗi, rà soát độ trượt dữ liệu. | **Trượt dữ liệu (Data/Model Drift):** Ngữ cảnh hoặc đề bài mới làm hệ thống sai dần mà không ai hay biết. | **Giám sát liên tục:** Kiểm tra định kỳ mẫu ngẫu nhiên; có kênh khiếu nại nhanh và nút tắt hệ thống bất kỳ lúc nào. |

- **Ý chốt vòng lặp liên tục:** Vòng đời AI **không kết thúc ở bước Triển khai**. Khi phát hiện sai lệch ở bước 6 (Giám sát), con người buộc phải quay ngược lại bước 2 (Dữ liệu) hoặc bước 3 (Huấn luyện) để sửa từ gốc, tuyệt đối không để hệ thống tự chạy mặc định mãi mãi.

---

## Slide 6 · Thiết kế Điểm kiểm soát và Ba cấp độ Can thiệp khẩn cấp
- **Cấu trúc chuẩn một Điểm kiểm soát (Human Checkpoint):** Không phải lời nhắc chung chung mà phải xác định đủ **4 thành phần**:
  1. **Chủ thể phê duyệt:** Đúng một cá nhân hoặc vai trò cụ thể chịu trách nhiệm (ví dụ: Giáo viên bộ môn, Quản trị viên hệ thống).
  2. **Ngưỡng tiêu chí định lượng:** Điều kiện rõ ràng để cho đi tiếp (ví dụ: tỷ lệ sai lệch điểm so với đáp án chuẩn ≤ 5%; không chứa dữ liệu cá nhân thật).
  3. **Bằng chứng đối chiếu:** Tài liệu, nhật ký chạy thử hoặc đoạn trích nguồn mà người duyệt phải xem trực tiếp.
  4. **Phương án xử lý khi không đạt:** Giữ lại để sửa, chuyển sang xử lý thủ công hoặc từ chối thực hiện.
- **Ba cấp độ can thiệp khẩn cấp khi vận hành thực tế:**
  - **Cấp 1 — Ghi đè (Override):** Con người sửa trực tiếp một kết quả sai đơn lẻ trước khi áp dụng cho người dùng.
  - **Cấp 2 — Ngắt khẩn cấp (Kill-switch):** Tạm ngưng ngay lập tức một tính năng hoặc toàn bộ hệ thống tự động để chặn rủi ro lan rộng.
  - **Cấp 3 — Thu hồi & chuyển quy trình dự phòng (Rollback):** Gỡ bỏ kết quả đã phát tán sai, đính chính thông tin và quay về quy trình con người xử lý trực tiếp.
- **Ba điều kiện bắt buộc kích hoạt Kill-switch ngay:** (1) Kết quả sai lặp lại hoặc gây bất công nghiêm trọng; (2) Lộ hoặc đòi truy cập dữ liệu riêng tư trái phép; (3) Không còn xác định được người chịu trách nhiệm giám sát.

---

## Slide 7 · Rủi ro ẩn: Bẫy tự động hóa (Automation Bias) và Ảo giác kiểm soát
- **Hiện tượng Bẫy tự động hóa (Automation Bias):** Là xu hướng tâm lý khiến con người **quá tin tưởng vào đề xuất của máy móc**, dần lơ là việc tự kiểm tra độc lập hoặc bỏ qua dấu hiệu sai lệch ngay trước mắt.
- **Kịch bản "Ảo giác kiểm soát" trong thực tế:**
  - Một trợ lý AI chấm đúng **98/100 bài** suốt nhiều tuần liền. Người duyệt dần tin tưởng tuyệt đối, sinh thói quen **bấm "Duyệt tất cả" mà không đọc lại**.
  - Khi gặp 2 bài sáng tạo bị chấm sai nghiêm trọng, lỗi vẫn lọt qua cổng phê duyệt. Lúc này, hệ thống **có tên cổng kiểm soát trên giấy tờ, nhưng thực tế con người đã mất hoàn toàn quyền kiểm soát**.
- **Ba nguyên tắc thiết kế giao diện chống Automation Bias:**
  1. **Hiển thị căn cứ kèm theo kết luận:** Không chỉ hiện con số "2,0 điểm" hay "Không phù hợp", mà phải hiện rõ đoạn bài làm/dữ liệu gốc dẫn tới gợi ý đó để người duyệt đối chiếu nhanh.
  2. **Gắn cờ nổi bật ca độ tin cậy thấp hoặc ngoại lệ:** Bắt buộc cảnh báo rõ các trường hợp bài viết bất thường, thiếu dữ liệu hoặc mâu thuẫn để người duyệt chú ý kiểm tra kỹ.
  3. **Xác nhận có chủ đích với quyết định rủi ro cao:** Loại bỏ nút "Duyệt hàng loạt 1 chạm" đối với điểm số chính thức, kỷ luật hay định hướng nghề nghiệp của học sinh.

---

## Slide 8 · Ba mô hình kiểm soát của con người trong hệ thống AI

| Mô hình kiểm soát | Cơ chế vận hành | Vai trò của con người | Ví dụ áp dụng phù hợp | Ranh giới tuyệt đối không áp dụng sai |
| --- | --- | --- | --- | --- |
| **Human-in-the-loop (HITL)** *(Con người trong vòng quyết định)* | Hệ thống dừng chờ ở bước quyết định; kết quả chỉ có hiệu lực sau khi con người xem và xác nhận. | Kiểm tra căn cứ, chỉnh sửa, đồng ý hoặc bác bỏ từng trường hợp trước khi tác động. | Chấm điểm luận chính thức, tư vấn chọn ngành học, duyệt thông báo gửi phụ huynh. | Không được biến thành "bấm duyệt cho có" vì bẫy tự động hóa. |
| **Human-on-the-loop (HOTL)** *(Con người trên vòng giám sát)* | Hệ thống tự động xử lý các tác vụ trong ngưỡng an toàn; con người theo dõi liên tục và có nút can thiệp. | Giám sát bảng điều khiển, xử lý các ca bị gắn cờ bất thường, sẵn sàng bật Kill-switch. | Gợi ý tài liệu ôn tập thư viện, phân loại thư hỏi đáp học sinh theo chủ đề. | Không áp dụng khi một lỗi đơn lẻ có thể gây thiệt hại không thể đảo ngược ngay lập tức. |
| **Human-out-of-the-loop (HOOTL)** *(Không can thiệp trực tiếp từng lượt)* | Hệ thống tự chạy hoàn toàn theo quy tắc định sẵn ở tác vụ rủi ro cực thấp, ít biến động. | Chỉ thiết lập quy tắc ban đầu và kiểm tra thống kê định kỳ. | Lọc thư rác kỹ thuật, sắp xếp từ khóa tra cứu đơn giản không đụng dữ liệu nhạy cảm. | **Cấm tuyệt đối** cho mọi quyết định ảnh hưởng đến quyền lợi, danh dự, điểm số hay an toàn của con người. |

---

## Slide 9 · Phân định vai trò AI và Con người trong quy trình ra quyết định
- **Nguyên tắc phân công năng lực bổ trợ (không thay thế con người):**

| Năng lực thế mạnh của AI | Độc quyền và trách nhiệm của Con người |
| --- | --- |
| Đọc và tổng hợp nhanh khối lượng lớn dữ liệu học tập, quy định, danh mục. | Hiểu hoàn cảnh cá nhân, sở thích, cảm xúc và mục tiêu dài hạn của người học. |
| Phát hiện mẫu lặp lại, tính điểm tham khảo, đối chiếu điều kiện sơ bộ. | Đánh giá tính sáng tạo, các trường hợp ngoại lệ và xung đột giá trị đạo đức. |
| Đưa ra danh sách phương án kèm cảnh báo thiếu dữ liệu hoặc điểm bất thường. | Kiểm chứng căn cứ, cân nhắc hậu quả xã hội và **đưa ra quyết định cuối cùng**. |

- **Áp dụng trực tiếp vào Hồ sơ tư vấn ngành học của An:**
  - **Hệ thống AI làm gì?** Đọc dữ liệu học bạ *đã được kiểm tra*, tổng hợp ưu/nhược điểm của các khối ngành và đưa ra gợi ý tham khảo kèm nguồn dữ kiện.
  - **Giáo viên cố vấn làm gì?** Đối chiếu lại bảng điểm gốc (phát hiện điểm Tin học thực tế là 8,0 chứ không phải 6,0), hỏi thêm về sở thích của An và giải thích giới hạn của gợi ý AI.
  - **Học sinh An làm gì?** Chủ động cân nhắc toàn bộ thông tin từ hệ thống và cố vấn để **tự xác nhận nguyện vọng cuối cùng** của mình.

---

## Slide 10 · Bốn trụ cột của Trách nhiệm giải trình (Accountability)
Để không rơi vào tình trạng đổ lỗi dây chuyền (*"tại phần mềm"*, *"tại thuật toán"*), một hệ thống AI có trách nhiệm giải trình bắt buộc phải bảo đảm đủ **4 trụ cột**:

1. **Bằng chứng đầu vào (Input Evidence):** Chứng minh được hệ thống đã dùng bộ dữ liệu nào, phiên bản nào và mục đích xử lý dữ liệu là gì.
2. **Nhật ký hành động (Audit Log):** Bản ghi tự động theo thời gian thực về đầu vào, công cụ hệ thống đã gọi, gợi ý đã tạo, người đã duyệt và thao tác chỉnh sửa.
3. **Khả năng giải thích (Explainability):** Hệ thống và đơn vị vận hành phải giải thích được lý do tạo ra kết quả bằng ngôn ngữ con người hiểu được, thay vì trả về một "hộp đen".
4. **Kênh rà soát và khiếu nại (Redress):** Có đầu mối con người cụ thể tiếp nhận phản hồi, sửa dữ liệu đầu vào sai và xem xét lại quyết định khi người dùng yêu cầu.

- **Minh họa một dòng Nhật ký hành động (Audit Log) chuẩn trong hồ sơ tư vấn:**
  > `Phiên G01 | Thời điểm: 14:05 | Nguồn đầu vào: Học bạ v1 (Tin 6,0) | Gợi ý AI: Tạm giữ | Cố vấn rà soát: Đối chiếu bản gốc Tin 8,0 | Kết quả cuối: Mở khóa chỉnh sửa & An chọn ngành CNTT`

---

## Slide 11 · Khung pháp lý về vai trò con người và minh bạch AI

- **Luật Trí tuệ nhân tạo (Luật số 134/2025/QH15, hiệu lực từ 01/03/2026) — Điều 11 khoản 1:**
  - *Phạm vi áp dụng:* Nhà cung cấp hệ thống AI tương tác trực tiếp với con người thuộc phạm vi điều chỉnh của luật tại Việt Nam.
  - *Quy định trọng tâm:* Bảo đảm hệ thống được thiết kế và vận hành để **"người sử dụng nhận biết khi đang tương tác với hệ thống"**, trừ trường hợp pháp luật có quy định khác.
- **Luật Bảo vệ dữ liệu cá nhân (Luật số 91/2025/QH15, hiệu lực từ 01/01/2026) — Điều 4 khoản 1 điểm a, c:**
  - *Phạm vi áp dụng:* Chủ thể dữ liệu và bên xử lý dữ liệu cá nhân tại Việt Nam, bao gồm dữ liệu học tập gắn với danh tính một học sinh.
  - *Quy định trọng tâm:* Chủ thể dữ liệu có quyền **"được biết về hoạt động xử lý dữ liệu cá nhân"** và quyền **xem, chỉnh sửa hoặc yêu cầu chỉnh sửa** dữ liệu của mình theo quy định.
- **Đối chiếu quốc tế — Quy định của EU về AI (EU AI Act, Regulation (EU) 2024/1689) — Điều 50 khoản 1, 5 (áp dụng từ 02/08/2026):**
  - *Quy định trọng tâm:* Thông báo rõ ràng cho cá nhân biết họ đang tương tác với hệ thống AI **chậm nhất ở lần tương tác đầu tiên** (trừ khi đã rõ trong bối cảnh sử dụng), đồng thời đề cao giám sát con người đối với các hệ thống tác động đến quyền lợi cá nhân.
- **Điểm cần lưu ý phản biện:** Chỉ gắn dòng chữ *"Tôi là AI"* mới đáp ứng nghĩa vụ minh bạch ban đầu, **chưa đủ** để chứng minh toàn bộ trách nhiệm giải trình — hệ thống vẫn bắt buộc phải có nhật ký, lý do và kênh tiếp nhận sửa sai.

---

## Slide 12 · Kiểm soát AI Agent trong hệ thống hiện đại

| Tiêu chí so sánh | Chatbot hỏi–đáp thông thường | Quy trình tự động cố định (Workflow) | Tác tử AI (AI Agent) |
| --- | --- | --- | --- |
| **Cách vận hành** | Nhận câu hỏi và trả lời bằng văn bản theo một lượt hội thoại. | Chạy tuần tự theo các bước cố định đã lập trình sẵn từ trước. | Tự phân tích mục tiêu, **lựa chọn công cụ**, theo dõi trạng thái và lặp bước đến khi đạt điều kiện dừng. |
| **Mức rủi ro kiểm soát** | Thấp đến trung bình (chỉ sinh chữ, dễ gây ảo giác thông tin). | Trung bình (dễ dự đoán vì đường đi cố định). | **Cao** nếu được cấp quyền tự tác động vào hệ thống bên ngoài hoặc vòng lặp mất kiểm soát. |

- **Hai nguyên tắc cứng khi đưa con người vào kiểm soát AI Agent:**
  1. **Nguyên tắc phân quyền tối thiểu (Least Privilege):** Chỉ cấp quyền **Đọc (Read-only)** trên kho dữ liệu giả lập hoặc tài liệu xác thực (như với Trợ lý AI Thư viện). **Cấm tuyệt đối** tự gửi email, đăng bài, xóa/sửa cơ sở dữ liệu hay thực hiện giao dịch.
  2. **Cổng phê duyệt trước hành động ra bên ngoài (HITL Gate):** Minh họa với *Trợ lý lập lịch ôn thi cá nhân*: `Mục tiêu tuần` → `AI Agent đọc thời khóa biểu & đề xuất khung giờ` → **`⛔ Cổng phê duyệt của học sinh (Xem / Sửa / Chặn)`** → `Chỉ khi bấm Đồng ý mới ghi vào Lịch cá nhân`.

---

## Slide 13 · Thực hành phân tích tổng hợp: Dự án & Hệ thống AI
- **Nhiệm vụ 1 — Kiểm soát dự án (6 thẻ tình huống rủi ro của Trợ lý Ôn thi):**
  Chọn tối thiểu **4 giai đoạn** cần đặt điểm kiểm soát, nêu rõ **Người phê duyệt**, **Tiêu chí kiểm soát** và **Hậu quả nếu bỏ qua**:
  - **S1 · Xác định mục tiêu:** Nhóm tự đặt mục tiêu thay giáo viên chấm điểm chính thức thay vì hỗ trợ luyện tập.
  - **S2 · Dữ liệu:** Đưa vào kho đề cũ có đáp án sai hoặc thiếu bài viết đa dạng vùng miền.
  - **S3 · Huấn luyện:** Mô hình chỉ đếm từ khóa cứng, chấm trượt các bài luận diễn đạt sáng tạo.
  - **S4 · Kiểm thử:** Chưa chạy thử trên các bài viết khó trước khi mở cho cả khối sử dụng.
  - **S5 · Triển khai:** Hệ thống tự động gửi điểm về phụ huynh khi giáo viên chưa kiểm tra.
  - **S6 · Giám sát:** Nhiều học sinh báo điểm bất thường nhưng không có nút dừng khẩn cấp.
- **Nhiệm vụ 2 — Đối chiếu pháp lý & giải trình (4 dấu vết `E1–E4` trong Hồ sơ của An):**
  - **E1:** Màn hình đầu ghi *"Phòng tư vấn — Trao đổi với cố vấn"*, không có dấu hiệu báo là AI.
  - **E2:** Mục đầu vào ghi rõ mục đích tư vấn và hiển thị học bạ Tin học **6,0** (bản đối chiếu gốc ghi **8,0**).
  - **E3:** Đầu ra kết luận *"Không phù hợp ngành CNTT"*, khóa mọi lựa chọn khác và không nêu lý do.
  - **E4:** Không có nhật ký phiên hay người duyệt; quầy tư vấn chưa có đầu mối nhận yêu cầu sửa dữ liệu.
  - *Yêu cầu:* Đánh giá **Đạt / Chưa đạt** cho 4 tiêu chí pháp lý từ 2 thẻ luật Việt Nam & EU và ghép đúng dấu vết `E1–E4`.

---

## Slide 14 · Bảng đáp án đối chiếu chuẩn

### Bảng 1 · Bốn điểm kiểm soát trọng yếu (Trợ lý Ôn thi)

| Giai đoạn | Điểm phê duyệt bắt buộc | Người chịu trách nhiệm | Hậu quả nếu bỏ qua |
| --- | --- | --- | --- |
| **02 · Dữ liệu (`S2`)** | Rà soát kho đề mẫu, xóa câu sai và dữ liệu thiên lệch. | Giáo viên bộ môn và người tạo dữ liệu | AI học sai ngay từ gốc, chấm thiếu công bằng. |
| **04 · Kiểm thử (`S4`)** | Chạy thử bộ bài đa dạng, đối chiếu nhận xét với giáo viên. | Người kiểm thử và giáo viên phản biện | Sót lỗi chấm lệch các bài diễn đạt sáng tạo. |
| **05 · Triển khai (`S5`)** | Khóa quyền tự gửi; giáo viên duyệt trước khi công bố. | Giáo viên phụ trách lớp | Gửi nhầm điểm về phụ huynh, gây bức xúc và hiểu lầm. |
| **06 · Giám sát (`S6`)** | Theo dõi phản ánh và kích hoạt nút dừng khẩn cấp khi cần. | Người vận hành và Nhà trường | Lỗi lặp lại kéo dài mà không thể xử lý kịp. |

### Bảng 2 · Đối chiếu trách nhiệm giải trình và pháp lý (`E1–E4`)

| Tiêu chí đối chiếu | Kết luận | Dấu vết | Lý do cụ thể |
| --- | --- | --- | --- |
| **Việt Nam (Luật AI Điều 11.1) · Nhận diện tương tác AI** | **Chưa đạt** | `E1` | Giao diện *"Trao đổi với cố vấn"* gây hiểu nhầm là người thật, thiếu thông báo là AI. |
| **Việt Nam (Luật BVDLCN Điều 4.1a) · Được biết dữ liệu & mục đích** | **Đạt** | `E2` | Màn hình hiển thị rõ đang dùng học bạ và nêu rõ mục đích tư vấn ngành học. |
| **Việt Nam (Luật BVDLCN Điều 4.1c) · Có đường yêu cầu sửa dữ liệu sai** | **Chưa đạt** | `E4` | Chưa có đầu mối tiếp nhận yêu cầu sửa điểm Tin học sai (6,0 so với gốc 8,0). |
| **EU (EU AI Act Điều 50.1, 5) · Thông báo AI ngay lần tương tác đầu** | **Chưa đạt** | `E1` | Không thông báo rõ cho người dùng biết đang tương tác với AI ngay từ lần đầu. |

---

## Slide 15 · Năm câu hỏi trắc nghiệm phân tích tình huống

1. **Câu 1 (Bẫy tự động hóa):** Trợ lý AI chấm nháp đạt độ chính xác 97% suốt học kỳ nên giáo viên hình thành thói quen bấm *"Duyệt tất cả"* mà không xem bài mẫu hay căn cứ chấm. Điều gì thực sự xảy ra với hệ thống này?
   - A. Hệ thống đã hoàn thiện quy trình Human-in-the-loop ở mức tối ưu.
   - B. Cổng phê duyệt chỉ còn mang tính hình thức; con người thực chất đã mất quyền kiểm soát do bẫy tự động hóa.
   - C. Trách nhiệm khi có bài chấm sai lúc này chuyển sang nhà phát triển mô hình.
   - D. Hệ thống có thể bỏ qua luôn bước giám sát định kỳ sau triển khai.
   - **Đáp án đúng:** B
   - **Giải thích:** Khi người duyệt tin tưởng máy móc quá mức và ngừng đối chiếu căn cứ, Automation Bias làm vô hiệu hóa điểm kiểm soát trên thực tế.

2. **Câu 2 (Chọn mô hình kiểm soát):** Nhà trường cần bố trí mô hình kiểm soát nào cho hệ thống AI hỗ trợ **xét duyệt học bổng cuối năm** và hệ thống **gợi ý sách tham khảo thư viện**?
   - A. Cả hai đều dùng Human-out-of-the-loop để tiết kiệm nhân lực tối đa.
   - B. Cả hai đều dùng Human-in-the-loop bắt buộc thầy cô duyệt từng lượt tìm sách.
   - C. Xét học bổng dùng Human-in-the-loop; gợi ý sách dùng Human-on-the-loop kèm nút dừng khi sai lệch.
   - D. Xét học bổng dùng Human-on-the-loop; gợi ý sách dùng Human-in-the-loop.
   - **Đáp án đúng:** C
   - **Giải thích:** Quyết định ảnh hưởng trực tiếp quyền lợi tài chính/danh dự của học sinh (học bổng) bắt buộc con người duyệt trước (HITL); tra cứu gợi ý sách ít rủi ro hơn phù hợp giám sát vòng ngoài (HOTL).

3. **Câu 3 (Trách nhiệm giải trình):** Khi một hệ thống AI tư vấn bị khiếu nại vì đưa ra gợi ý sai nghiêm trọng, cặp bằng chứng nào là **điều kiện cần** để truy vết đúng nguyên nhân gốc rễ?
   - A. Điểm tự tin của mô hình và số lượt người dùng bấm thích giao diện.
   - B. Phiên bản dữ liệu đầu vào, đầu ra đã tạo, thời điểm phát sinh và định danh người phê duyệt.
   - C. Tốc độ phản hồi trung bình và cấu hình phần cứng máy chủ lúc chạy.
   - D. Dòng thông báo *"Đây là hệ thống AI"* hiển thị ở màn hình chào mừng.
   - **Đáp án đúng:** B
   - **Giải thích:** Chỉ gắn nhãn AI hoặc xem điểm tự tin không thể truy lại vì sao sai; Nhật ký hành động (Audit Log) nối đầu vào – đầu ra – thời điểm – người duyệt mới bảo đảm trách nhiệm giải trình.

4. **Câu 4 (Áp dụng Luật Bảo vệ dữ liệu cá nhân):** Khi phát hiện học bạ hiển thị trong hệ thống AI tư vấn bị sai lệch điểm so với bản gốc, thao tác thiết kế nào bảo đảm đúng **Điều 4 khoản 1 điểm a, c của Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15**?
   - A. Tạm ẩn toàn bộ bảng điểm đầu vào để tránh học sinh thắc mắc.
   - B. Tự động tăng điểm trung bình lên mức an toàn bằng thuật toán làm tròn.
   - C. Cho người học xem dữ liệu đang xử lý, biết mục đích dùng và gửi yêu cầu chỉnh sửa tới người phụ trách.
   - D. Giữ nguyên điểm sai vì hệ thống đã hoàn tất tính toán cho kỳ tư vấn.
   - **Đáp án đúng:** C
   - **Giải thích:** Điều 4 khoản 1 điểm a và c ghi nhận quyền được biết về hoạt động xử lý dữ liệu cá nhân và quyền xem, chỉnh sửa hoặc yêu cầu chỉnh sửa dữ liệu của mình.

5. **Câu 5 (Áp dụng minh bạch AI Việt Nam & EU):** Giao diện *"Phòng tư vấn — Trao đổi với cố vấn"* không hề ghi chú đây là hệ thống tự động. Theo **Điều 11 khoản 1 Luật Trí tuệ nhân tạo 134/2025/QH15** và **Điều 50 khoản 1, 5 EU AI Act**, thiết kế đúng phải làm gì?
   - A. Chậm nhất ở lần tương tác đầu tiên, hiển thị thông báo rõ ràng để người dùng nhận biết đang tương tác với hệ thống AI.
   - B. Chỉ cần thông báo khi học sinh gửi đơn khiếu nại về kết quả tư vấn.
   - C. Ghi chú nhỏ trong tài liệu hướng dẫn cuối năm học cho nhà trường lưu trữ.
   - D. Đặt tên giao diện gần giống tên thật của giáo viên để tăng cảm giác thân thiện.
   - **Đáp án đúng:** A
   - **Giải thích:** Cả luật Việt Nam (Điều 11.1 Luật 134/2025/QH15) và EU AI Act (Điều 50.1, 5) đều yêu cầu bảo đảm người dùng nhận biết rõ khi tương tác trực tiếp với hệ thống AI.

---

## Slide 16 · Tổng kết 4 nguyên tắc trọng tâm và Tình huống vận dụng

- **Bốn nguyên tắc trọng tâm cần nắm vững:**
  1. **Kiểm soát xuyên suốt vòng đời 6 giai đoạn:** Không chỉ kiểm tra lúc phát hành; phải có điểm phê duyệt cụ thể và tính lặp lại từ Giám sát về Dữ liệu/Mô hình.
  2. **Chọn đúng mô hình HITL/HOTL và tránh Bẫy tự động hóa:** Quyết định tác động quyền lợi con người phải có người duyệt thực chất kèm căn cứ đối chiếu, không bấm duyệt máy móc.
  3. **Bảo đảm đủ 4 trụ cột Trách nhiệm giải trình:** Bằng chứng đầu vào – Nhật ký hành động (Audit Log) – Giải thích lý do – Kênh rà soát và khiếu nại.
  4. **Tuân thủ minh bạch và quyền chủ thể dữ liệu:** Người dùng phải được biết đang tương tác với AI ngay từ đầu và có quyền xem, yêu cầu sửa dữ liệu cá nhân sai lệch.

- **Tình huống vận dụng đa chiều:**
  - *Bối cảnh:* Lúc 22 giờ đêm trước hạn chốt đăng ký nguyện vọng, Chatbot tuyển sinh của trường báo điểm chuẩn năm trước là **21,5** (thực tế là **24,5**) do người cấu hình nạp nhầm tệp dữ liệu từ hai năm trước; đã có **300 thí sinh** nhận câu trả lời sai.
  - *Câu hỏi thảo luận (3 ý):*
    1. Ai có quyền kích hoạt nút dừng khẩn cấp (Kill-switch)?
    2. Cần thực hiện ngay 3 bước xử lý khẩn cấp nào trong đêm đó?
    3. Cần dựa vào những thông tin nào trong Nhật ký hành động (Audit Log) để giải trình với thí sinh và khắc phục tận gốc?
  - *Đáp án gợi ý:*
    1. **Chủ thể kích hoạt:** Quản trị viên hệ thống hoặc Trưởng ban phụ trách tuyển sinh của nhà trường.
    2. **Ba bước xử lý khẩn cấp (Kill-switch → Rollback → Sửa gốc):** (a) Tạm ngưng ngay chatbot để chặn câu trả lời sai thứ 301 trở đi; (b) Đăng thông báo đính chính công khai kèm bảng điểm chuẩn gốc và chủ động rà soát danh sách 300 lượt hỏi để cảnh báo kịp thời; (c) Thay thế đúng tệp dữ liệu nguồn và kiểm thử lại trước khi mở lại.
    3. **Truy vết bằng Audit Log:** Kiểm tra mã phiên bản tệp dữ liệu đã nạp (`Input Evidence`), thời điểm cập nhật, danh sách phiên trả lời bị ảnh hưởng và người đã phê duyệt đưa tệp lên bước Triển khai để lập hồ sơ giải trình minh bạch và bổ sung bước kiểm duyệt tệp dữ liệu (Checkpoint 02) ngăn lỗi tái diễn.
