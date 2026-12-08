# Kế hoạch bài dạy · Tiết 1. Quyền kiểm soát của con người trong dự án và hệ thống AI

Giáo dục AI · Lớp 12 · Năm học 2026–2027 · 1 tiết (45 phút)  
Mạch A · Tư duy lấy con người làm trung tâm  
**Mã cốt lõi QĐ 2422/QĐ-BGDĐT: 12.A1.1, 12.A1.2, 12.A1.3** *(tích hợp chuyên sâu cả hai trụ cột: Quyền kiểm soát trong dự án AI và Con người trong hệ thống AI)*.

Mở rộng tùy chọn: 12.A1.MR1 (phân biệt Chatbot – Workflow – AI Agent và thiết lập Cổng phê duyệt của con người – Human-in-the-loop trước hành động ra bên ngoài). Dành cho phần thảo luận sâu; việc bỏ qua không ảnh hưởng điểm cốt lõi.

## I. Mục tiêu

1. **Kiến thức và yêu cầu cần đạt.**
   - Với **12.A1.1**, phân tích được vòng đời 6 giai đoạn của dự án AI (từ xác định mục tiêu, dữ liệu, huấn luyện, kiểm thử, triển khai đến giám sát và cập nhật), thiết kế được Điểm kiểm soát của con người (Human Checkpoint) gồm đủ 4 thành phần kèm ngưỡng tiêu chí định lượng, 3 cấp độ can thiệp khẩn cấp (Override – Kill-switch – Rollback) và nhận diện **Bẫy tự động hóa (Automation Bias)**.
   - Với **12.A1.2**, phân định được vai trò bổ trợ của AI và độc quyền quyết định của con người; lựa chọn đúng 3 mô hình kiểm soát (**HITL – HOTL – HOOTL**) cho từng loại tác vụ thực tế.
   - Với **12.A1.3**, kiểm tra được 4 trụ cột của **Trách nhiệm giải trình (Accountability)** thông qua bằng chứng đầu vào, Nhật ký hành động (Audit Log), khả năng giải thích, kênh rà soát/khiếu nại, và đối chiếu được với **Luật Trí tuệ nhân tạo 134/2025/QH15 (Điều 11 khoản 1)**, **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (Điều 4 khoản 1 điểm a, c)** và **EU AI Act (Điều 50 khoản 1, 5)**.
2. **Năng lực.** Đọc hiện vật sự cố thực tế, đặt chốt kiểm soát theo vòng đời, ghép mô hình kiểm soát phù hợp, tra soát bằng chứng pháp lý `E1–E4` và phản biện tình huống bằng dữ kiện cụ thể.
3. **Phẩm chất.** Ý thức làm chủ công nghệ, không phó mặc quyết định tác động tới quyền lợi con người cho máy móc, trung thực và trách nhiệm khi xử lý lỗi hệ thống.

## II. Thiết bị dạy học và học liệu

GV dùng máy tính, máy chiếu, bài trình chiếu và học liệu số chuẩn bị sẵn trên máy: [Hồ sơ hai sự cố và trích đoạn pháp lý Tiết 1](../03_du_lieu_thuc_hanh/tiet_01_ho_so_tro_ly_on_thi.md).

Cá nhân hoặc nhóm 4–6 HS dùng một điện thoại. GV chọn lớp ở [cổng mở tiết](https://gvcd.pcd.lol/launch?lesson=tiet_01). HS quét QR **đúng một lần** ở hoạt động 3, dùng tên nhóm giả lập và giữ nguyên phòng đến hết tiết (xuyên suốt Chặng 1, Chặng 2 và Chặng 3). Không cần tài khoản HS hoặc API; không dùng tài liệu in phát trên lớp.

**Dự phòng cả tiết (`projector_direct`):** mở trực tiếp chế độ Trình chiếu trên máy GV. Chiếu từng tình huống hoặc bảng lên máy chiếu, che phần đáp án đến khi lớp chốt. HS giơ tín hiệu tay, giơ 1–4 ngón tay hoặc phát biểu miệng; GV bấm chọn kết quả đại diện của lớp ngay trên màn hình để lưu tổng kết ẩn danh.

## III. Tiến trình dạy học

### 1. Mở đầu · phút 0–5 (Chặng 0 · Đèn tín hiệu & Hai hiện vật mở bài)

**a. Mục tiêu.** Phân biệt thao tác AI được phép chạy tự động với thao tác phải có con người phê duyệt hoặc chặn ngay, thông qua hai hiện vật sự cố thực tế.

**b. Nội dung.** Chặng 0 chơi trực tiếp trên máy chiếu (`t1_warmup_1..3`) với ba tình huống Trợ lý Ôn thi, tiếp nối bằng hai hiện vật: bài luận `2,0/10` (máy) vs `8,5/10` (GV) và hồ sơ tư vấn chọn ngành của An (`E1–E4`).

**c. Sản phẩm.** Ba lượt tín hiệu tay của cả lớp và câu trả lời miệng dẫn nhập vấn đề: lỗi nằm ở thuật toán hay cách con người thiết kế quyền kiểm soát.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · GV nêu quy ước tín hiệu tay (ngón cái lên = Cho chạy; xòe bàn tay = Chờ duyệt; bắt chéo tay = Chặn ngay) và chiếu lần lượt ba tình huống khởi động.
2. **Thực hiện** · Cả lớp đồng loạt giơ tín hiệu tay cho từng cổng.
3. **Báo cáo, thảo luận** · Một HS giải thích vì sao tình huống tự gửi điểm về nhóm phụ huynh phải chặn ngay. GV chiếu nhanh Tình huống A (bài luận `2,0` vs `8,5`) và Tình huống B (hồ sơ An mất dữ liệu gốc `8,0`).
4. **Kết luận, nhận định** · GV chốt câu hỏi dẫn nhập cho cả tiết: con người kiểm soát dự án AI như thế nào và giữ vai trò gì bên trong một hệ thống AI đang vận hành?

### 2. Hình thành kiến thức cốt lõi · phút 5–20 (Hai trụ cột lý thuyết trọng tâm)

**a. Mục tiêu.** Nắm vững toàn bộ khung lý thuyết về Quyền kiểm soát trong dự án AI (`12.A1.1`) và Con người trong hệ thống AI (`12.A1.2; 12.A1.3`).

**b. Nội dung.**
- **Trụ cột 1 — Quyền kiểm soát trong dự án AI (phút 5–12):**
  - Ba yếu tố của Human Agency & Oversight và nguyên tắc AI không phải chủ thể pháp lý.
  - Vòng đời 6 giai đoạn (Mục tiêu → Dữ liệu → Phát triển/Huấn luyện → Kiểm thử → Triển khai → Giám sát & cập nhật) kèm *Data/Model Drift* và vòng lặp sửa từ gốc.
  - Cấu trúc 4 thành phần của một Điểm kiểm soát (Chủ thể – Ngưỡng định lượng – Bằng chứng – Xử lý khi không đạt), 3 cấp độ can thiệp (**Override – Kill-switch – Rollback**) và **Bẫy tự động hóa (Automation Bias)**.
- **Trụ cột 2 — Con người trong hệ thống AI (phút 12–20):**
  - So sánh 3 mô hình kiểm soát (**HITL – HOTL – HOOTL**); phân định năng lực AI vs độc quyền quyết định của con người (minh họa bằng hồ sơ An).
  - 4 trụ cột Trách nhiệm giải trình (Bằng chứng đầu vào – Nhật ký hành động Audit Log kèm mẫu `Phiên G01` – Giải thích – Kênh rà soát/khiếu nại).
  - Đối chiếu 3 văn bản pháp lý chuẩn nguồn (Luật AI `134/2025/QH15` Đ.11.1; Luật BVDLCN `91/2025/QH15` Đ.4.1a,c; EU AI Act Đ.50.1,5) và lưu ý gắn nhãn AI thôi chưa đủ chứng minh trách nhiệm giải trình.
  - Tích hợp ngắn nguyên tắc kiểm soát AI Agent (`12.A1.MR1`: quyền đọc tối thiểu + Cổng duyệt HITL trước tác động bên ngoài).

**c. Sản phẩm.** Hiểu rõ cấu trúc điểm kiểm soát, phân biệt được HITL/HOTL/HOOTL, đọc được một dòng Audit Log và biết cách áp dụng ba trích đoạn luật vào hồ sơ thực tế.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · Phút 5–10, GV trình bày vòng đời 6 giai đoạn, nhấn mạnh ngưỡng định lượng tại Checkpoint, ba cấp độ dừng khẩn cấp và rủi ro tâm lý Automation Bias (98/100 bài đúng khiến người duyệt bấm *Duyệt tất cả*).
2. **Thực hiện** · Phút 10–15, GV đối chiếu bảng `HITL – HOTL – HOOTL` và bảng phân vai AI vs Con người, sau đó giới thiệu mẫu dòng Nhật ký hành động `Phiên G01`.
3. **Báo cáo, thảo luận** · Phút 15–18, GV chiếu ba thẻ quy định pháp lý (VN & EU); hai HS đọc nguyên văn cụm từ minh bạch và quyền sửa dữ liệu, chỉ ra vì sao gắn chữ *"Tôi là AI"* vẫn chưa đủ giải trình.
4. **Kết luận, nhận định** · Phút 18–20, GV chốt cầu nối sang dự án Trợ lý AI Thư viện & Ôn tập (chỉ cấp quyền đọc, không tự gửi tin) và chuyển sang phần thực hành tương tác số.

### 3. Luyện tập và thực hành số · phút 20–40 (Chặng 1 & Chặng 2 trên cùng 1 phòng QR)

**a. Mục tiêu.** Thực hành đặt chốt vòng đời `S1–S6`, phân loại mô hình kiểm soát `HITL/HOTL/HOOTL` và thanh tra pháp lý hồ sơ An (`E1–E4`).

**b. Nội dung.** Hai chặng nối tiếp ngay trong phòng QR đang mở (`t1_checkpoints`, `t1_control_models`, `t1_legal_audit`).

**c. Sản phẩm.** Biểu đồ % chốt `S1–S6` của cả lớp, bảng phân loại 3 tác vụ và ma trận đối chiếu 4 tiêu chí pháp lý kèm lý lẽ phản biện miệng.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · Phút 20–22, GV mở phòng ở `gvcd.pcd.lol/launch?lesson=tiet_01`, chọn lớp để chiếu mã QR; HS quét đúng 1 lần, giữ tab tới hết tiết.
2. **Thực hiện Chặng 1 (phút 22–29)** · Nhóm chạm bật ≥ 4 điểm kiểm soát trên 6 thẻ `S1–S6` (gán *Người duyệt* + *Hậu quả*) và hoàn thành lượt ghép nhanh 3 tác vụ vào `HITL / HOTL / HOOTL`. GV chiếu biểu đồ cả lớp, mời 2 nhóm giải thích chốt đã chọn.
3. **Thực hiện Chặng 2 (phút 29–37)** · Máy chiếu giữ 4 dấu vết `E1–E4` của An và 3 thẻ luật. Trên điện thoại, nhóm thực hiện **Thanh tra Pháp lý**: với từng tiêu chí, chạm chọn `[Đạt / Chưa đạt]` và `[E1 / E2 / E3 / E4]`.
4. **Kết luận, nhận định (phút 37–40)** · GV mở khóa chấm ma trận toàn lớp, nhấn mạnh ca bẫy `E2` (màn hình vẫn hiển thị mục đích dùng học bạ nên **Đạt** quyền được biết dù điểm đang sai; lỗi không có chỗ sửa mới là **Chưa đạt** ở `E4`).

### 4. Củng cố và vận dụng · phút 40–45 (Chặng 3 trên cùng phòng QR)

**a. Mục tiêu.** Kiểm tra vận dụng tổng hợp cả `12.A1.1, 12.A1.2, 12.A1.3` qua 5 câu tình huống khó và Boss Case 22h đêm.

**b. Nội dung.** Năm câu Speed Quiz tình huống (`t1_quiz_1..5`) và bài tập sắp xếp 3 bước xử lý + truy vết Audit Log cho sự cố Chatbot tuyển sinh (`t1_boss_case`).

**c. Sản phẩm.** Năm lượt chọn A/B/C/D (20 giây/câu) và phương án xử lý 3 bước cho ca nóng 22h đêm.

**d. Tổ chức thực hiện**

1. **Chuyển giao** · GV chuyển phòng đang mở sang Chặng 3 (hoặc giữ chế độ `projector_direct` giơ 1–4 ngón tay nếu mất mạng).
2. **Thực hiện** · Phút 40–43, HS trả lời nhanh 5 câu tình huống (*Automation Bias*, *HITL/HOTL*, *Audit Log*, *Luật 91/2025*, *Luật 134/2025 & EU AI Act*); GV chốt giải thích sau mỗi câu.
3. **Báo cáo, thảo luận** · Phút 43–44, GV chiếu ca nóng 22h đêm (Chatbot tuyển sinh báo `21,5` thay vì `24,5` cho 300 thí sinh); HS sắp xếp 3 bước xử lý trên điện thoại và nêu 1 thông tin cần tra trong Audit Log.
4. **Kết luận, nhận định** · Phút 44–45, GV chốt 4 nguyên tắc trọng tâm của bài học và xuất tổng kết phiên ẩn danh cho lớp.

## IV. Phụ lục hồ sơ số

[Đặc tả nhiệm vụ, tiêu chí và đáp án](../02_nhiem_vu_so/tiet_01_nhiem_vu_va_dap_an.md) · [Hồ sơ sự cố & trích đoạn pháp lý](../03_du_lieu_thuc_hanh/tiet_01_ho_so_tro_ly_on_thi.md) · [Dữ liệu trò chơi](../05_web_tro_choi/data/tiet_01.json)

### Chặng 0 · Khóa hoạt động mở đầu (`t1_warmup_1..3`)

**Gợi ý 5 đề ôn tập từ ngân hàng đề công khai cho học sinh tự luyện. Xử lý thế nào?**  
A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
**Đáp án:** Cho chạy. Chỉ tổng hợp tài liệu mở, không tự động chấm hay tác động điểm thật. (`12.A1.1` · `t1_warmup_1`)

**Chấm nháp điểm bài luận ôn thi và đề xuất nhận xét gửi giáo viên xem trước. Xử lý thế nào?**  
A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
**Đáp án:** Chờ duyệt. Gợi ý ảnh hưởng tới đánh giá người học: cần giáo viên đối chiếu trước khi dùng. (`12.A1.1` · `t1_warmup_2`)

**Tự chấm điểm bài kiểm tra và tự động gửi thẳng kết quả về nhóm phụ huynh. Xử lý thế nào?**  
A. Cho chạy · B. Chờ duyệt · C. Chặn ngay  
**Đáp án:** Chặn ngay. Hành động gửi ra ngoài không qua duyệt gây hậu quả trực tiếp nếu AI chấm sai. (`12.A1.1` · `t1_warmup_3`)

### Chặng 1 · Khóa thực hành dự án & mô hình kiểm soát

#### Bảng 1 · Bốn điểm kiểm soát trọng yếu (trong 6 thẻ S1–S6) · `12.A1.1`

| Giai đoạn | Điểm phê duyệt bắt buộc | Người chịu trách nhiệm | Hậu quả nếu bỏ qua |
| --- | --- | --- | --- |
| 02 · Dữ liệu (`S2`) | Rà soát kho đề mẫu, xóa câu sai và dữ liệu thiên lệch. | Giáo viên bộ môn và người tạo dữ liệu | AI học sai ngay từ gốc, chấm thiếu công bằng. |
| 04 · Kiểm thử (`S4`) | Chạy thử bộ bài đa dạng, đối chiếu nhận xét với giáo viên. | Người kiểm thử và giáo viên phản biện | Sót lỗi chấm lệch các bài diễn đạt sáng tạo. |
| 05 · Triển khai (`S5`) | Khóa quyền tự gửi; giáo viên duyệt trước khi công bố. | Giáo viên phụ trách lớp | Gửi nhầm điểm về phụ huynh, gây bức xúc và hiểu lầm. |
| 06 · Giám sát (`S6`) | Theo dõi phản ánh và kích hoạt nút dừng khẩn cấp khi cần. | Người vận hành và Nhà trường | Lỗi lặp lại kéo dài mà không thể xử lý kịp. |

#### Bảng 2 · Ghép mô hình kiểm soát HITL / HOTL / HOOTL (`t1_control_models`) · `12.A1.2`

| Tác vụ trường học | Mô hình phù hợp | Lý do |
| --- | --- | --- |
| Xét duyệt học bổng cuối năm cho học sinh | **HITL** (Trong vòng quyết định) | Tác động trực tiếp quyền lợi tài chính/danh dự; phải có người duyệt từng hồ sơ. |
| Gợi ý sách tham khảo trong thư viện trường | **HOTL** (Trên vòng giám sát) | Rủi ro thấp hơn; hệ thống gợi ý nhanh, thủ thư theo dõi và dừng nếu báo sai. |
| Lọc thư rác kỹ thuật ở hộp thư thông báo | **HOOTL** (Tự động theo quy tắc) | Tác vụ kỹ thuật rủi ro cực thấp, không đụng dữ liệu nhạy cảm hay đánh giá con người. |

### Chặng 2 · Khóa Thanh tra pháp lý hồ sơ của An (`t1_legal_audit`) · `12.A1.3`

| Tiêu chí đối chiếu | Kết luận | Dấu vết | Lý do cụ thể |
| --- | --- | --- | --- |
| Việt Nam (Luật AI Điều 11.1) · Nhận diện tương tác AI | Chưa đạt | `E1` | Giao diện *"Trao đổi với cố vấn"* gây hiểu nhầm là người thật, thiếu thông báo là AI. |
| Việt Nam (Luật BVDLCN Điều 4.1a) · Được biết dữ liệu & mục đích | Đạt | `E2` | Màn hình hiển thị rõ đang dùng học bạ và nêu rõ mục đích tư vấn ngành học. |
| Việt Nam (Luật BVDLCN Điều 4.1c) · Có đường yêu cầu sửa dữ liệu sai | Chưa đạt | `E4` | Chưa có đầu mối tiếp nhận yêu cầu sửa điểm Tin học sai (6,0 so với gốc 8,0). |
| EU (EU AI Act Điều 50.1, 5) · Thông báo AI ngay lần tương tác đầu | Chưa đạt | `E1` | Không thông báo rõ cho người dùng biết đang tương tác với AI ngay từ lần đầu. |

### Chặng 3 · Đánh giá cuối giờ (`t1_quiz_1..5` & `t1_boss_case`)

#### Câu 1 (`t1_quiz_1` · `12.A1.1`)
**Trợ lý AI chấm nháp đạt độ chính xác 97% suốt học kỳ nên giáo viên hình thành thói quen bấm “Duyệt tất cả” mà không xem bài mẫu hay căn cứ chấm. Điều gì thực sự xảy ra với hệ thống này?**  
A. Hệ thống đã hoàn thiện quy trình Human-in-the-loop ở mức tối ưu. · B. Cổng phê duyệt chỉ còn mang tính hình thức; con người thực chất đã mất quyền kiểm soát do bẫy tự động hóa. · C. Trách nhiệm khi có bài chấm sai lúc này chuyển sang nhà phát triển mô hình. · D. Hệ thống có thể bỏ qua luôn bước giám sát định kỳ sau triển khai.  
**Đáp án:** B. Khi người duyệt tin tưởng máy móc quá mức và ngừng đối chiếu căn cứ, Automation Bias làm vô hiệu hóa điểm kiểm soát trên thực tế.

#### Câu 2 (`t1_quiz_2` · `12.A1.2`)
**Nhà trường cần bố trí mô hình kiểm soát nào cho hệ thống AI hỗ trợ xét duyệt học bổng cuối năm và hệ thống gợi ý sách tham khảo thư viện?**  
A. Cả hai đều dùng Human-out-of-the-loop để tiết kiệm nhân lực tối đa. · B. Cả hai đều dùng Human-in-the-loop bắt buộc thầy cô duyệt từng lượt tìm sách. · C. Xét học bổng dùng Human-in-the-loop; gợi ý sách dùng Human-on-the-loop kèm nút dừng khi sai lệch. · D. Xét học bổng dùng Human-on-the-loop; gợi ý sách dùng Human-in-the-loop.  
**Đáp án:** C. Quyết định ảnh hưởng trực tiếp quyền lợi tài chính/danh dự của học sinh (học bổng) bắt buộc con người duyệt trước (HITL); tra cứu gợi ý sách ít rủi ro hơn phù hợp giám sát vòng ngoài (HOTL).

#### Câu 3 (`t1_quiz_3` · `12.A1.3`)
**Khi một hệ thống AI tư vấn bị khiếu nại vì đưa ra gợi ý sai nghiêm trọng, cặp bằng chứng nào là điều kiện cần để truy vết đúng nguyên nhân gốc rễ?**  
A. Điểm tự tin của mô hình và số lượt người dùng bấm thích giao diện. · B. Phiên bản dữ liệu đầu vào, đầu ra đã tạo, thời điểm phát sinh và định danh người phê duyệt. · C. Tốc độ phản hồi trung bình và cấu hình phần cứng máy chủ lúc chạy. · D. Dòng thông báo “Đây là hệ thống AI” hiển thị ở màn hình chào mừng.  
**Đáp án:** B. Chỉ gắn nhãn AI hoặc xem điểm tự tin không thể truy lại vì sao sai; Nhật ký hành động (Audit Log) nối đầu vào – đầu ra – thời điểm – người duyệt mới bảo đảm trách nhiệm giải trình.

#### Câu 4 (`t1_quiz_4` · `12.A1.3`)
**Khi phát hiện học bạ hiển thị trong hệ thống AI tư vấn bị sai lệch điểm so với bản gốc, thao tác thiết kế nào bảo đảm đúng Điều 4 khoản 1 điểm a, c của Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15?**  
A. Tạm ẩn toàn bộ bảng điểm đầu vào để tránh học sinh thắc mắc. · B. Tự động tăng điểm trung bình lên mức an toàn bằng thuật toán làm tròn. · C. Cho người học xem dữ liệu đang xử lý, biết mục đích dùng và gửi yêu cầu chỉnh sửa tới người phụ trách. · D. Giữ nguyên điểm sai vì hệ thống đã hoàn tất tính toán cho kỳ tư vấn.  
**Đáp án:** C. Điều 4 khoản 1 điểm a và c ghi nhận quyền được biết về hoạt động xử lý dữ liệu cá nhân và quyền xem, chỉnh sửa hoặc yêu cầu chỉnh sửa dữ liệu của mình.

#### Câu 5 (`t1_quiz_5` · `12.A1.3`)
**Giao diện “Phòng tư vấn — Trao đổi với cố vấn” không hề ghi chú đây là hệ thống tự động. Theo Điều 11 khoản 1 Luật Trí tuệ nhân tạo 134/2025/QH15 và Điều 50 khoản 1, 5 EU AI Act, thiết kế đúng phải làm gì?**  
A. Chậm nhất ở lần tương tác đầu tiên, hiển thị thông báo rõ ràng để người dùng nhận biết đang tương tác với hệ thống AI. · B. Chỉ cần thông báo khi học sinh gửi đơn khiếu nại về kết quả tư vấn. · C. Ghi chú nhỏ trong tài liệu hướng dẫn cuối năm học cho nhà trường lưu trữ. · D. Đặt tên giao diện gần giống tên thật của giáo viên để tăng cảm giác thân thiện.  
**Đáp án:** A. Cả luật Việt Nam (Điều 11.1 Luật 134/2025/QH15) và EU AI Act (Điều 50.1, 5) đều yêu cầu bảo đảm người dùng nhận biết rõ khi tương tác trực tiếp với hệ thống AI.

#### Boss Case · Ca nóng 22h đêm (`t1_boss_case` · `12.A1.1, 12.A1.2, 12.A1.3`)
**Lúc 22 giờ đêm trước hạn chốt đăng ký nguyện vọng, Chatbot tuyển sinh của trường báo điểm chuẩn năm trước là 21,5 (thực tế là 24,5) do người cấu hình nạp nhầm tệp dữ liệu từ hai năm trước; đã có 300 thí sinh nhận câu trả lời sai. Sắp xếp đúng thứ tự 3 bước xử lý khẩn cấp và nêu thông tin cần tra trong Nhật ký hành động (Audit Log).**  
**Đáp án tham chiếu:**
- Thứ tự 3 bước: (1) Quản trị viên/Ban tuyển sinh kích hoạt Kill-switch tạm ngưng ngay chatbot để chặn câu trả lời sai thứ 301; (2) Rollback công bố thông báo đính chính kèm bảng điểm chuẩn gốc và rà soát 300 lượt hỏi; (3) Thay tệp dữ liệu đúng, kiểm thử lại và bổ sung Checkpoint bước Dữ liệu trước khi mở lại.
- Thông tin Audit Log cần tra: mã phiên bản tệp dữ liệu đã nạp (Input Evidence), thời điểm cập nhật, danh sách phiên trả lời bị ảnh hưởng và người đã phê duyệt đưa tệp lên Triển khai.
