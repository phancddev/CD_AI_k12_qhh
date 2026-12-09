# Hệ thống Trò chơi & Thực hành Tương tác AI Lớp 12

Ứng dụng Web App Lớp học Không Giấy phục vụ chương trình Tin học / Chuyên đề AI Lớp 12 (12 tiết), triển khai trọn gói trên **01 Cloudflare Worker Free Tier** với **2 Subdomain** độc lập, **Cloudflare D1**, **Durable Objects (SQLite + WebSocket Hibernation + Alarm)** và **PWA Offline** cho máy chiếu.

---

## 1. Kiến trúc 2 Subdomain trên 1 Worker

| Cổng truy cập | Vai trò | Cơ chế bảo mật & Dữ liệu |
|---|---|---|
| `gvcd.pcd.lol` | **Cổng Giáo viên & Máy chiếu** | Xác thực qua JWT (`HMAC-SHA256`) trong cookie `__Host-gv` (`HttpOnly; Secure; SameSite=Lax`, **không** có `Domain=`). Đăng ký có Turnstile + mã mời `TEACHER_INVITE_CODE`. Hỗ trợ PWA Offline (`projector_direct`). |
| `cdk12.pcd.lol` | **Cổng Học sinh quét QR** | Vào thẳng đường dẫn `/<slug>/<code6>` (hoặc nhập mã thủ công). Không đăng nhập, không thu thập dữ liệu cá nhân, chỉ nhập Biệt danh/Tên nhóm có lọc từ nhạy cảm. Payload nhẹ, không nạp dữ liệu JSON toàn bộ 12 tiết. |

### Thành phần lưu trữ & Realtime
- **Cloudflare D1 (4 bảng cốt lõi):** `teachers`, `classes`, `lesson_sessions`, `active_rooms` (xem `migrations/0001_init.sql`).
- **Durable Object `RoomDO`:**
  - Dùng **SQLite Storage nội bộ** lưu `room`, `players`, `answers`, `votes`.
  - Dùng **WebSocket Hibernation API** (`ctx.acceptWebSocket`) kèm AutoResponse `'ping' -> 'pong'` để không đánh thức DO khi heartbeat.
  - Dùng **DO Alarm** (hết thời gian câu hỏi hoặc quá 45 phút không thao tác) để tự khóa câu và ghi tổng kết 1 lần (`auto_closed` / `completed`) về D1. **Không ghi từng lượt bấm của học sinh vào D1.**

---

## 2. Chạy phát triển Local Dev

### Yêu cầu môi trường
- Node.js **>= 22.23.4** (khớp yêu cầu `astro@7.x`)
- `npm ci`

### Thiết lập biến môi trường cục bộ
Tạo tệp `05_web_tro_choi/.dev.vars` (tệp này đã được bỏ qua trong `.gitignore`):

```dotenv
LOCAL_DEV=1
JWT_SECRET=thay-bang-chuoi-bi-mat-ngau-nhien-dai-it-nhat-32-ky-tu
TEACHER_INVITE_CODE=MA-MOI-GV-2026
TURNSTILE_SECRET=
TURNSTILE_SITE_KEY=
```

### Khởi chạy
```bash
cd 05_web_tro_choi
npm ci
npx wrangler d1 migrations apply ai-lop-12 --local
npm run dev
```

Khi `LOCAL_DEV=1`:
- Cổng Giáo viên: `http://gv.localhost:8787` (hoặc `http://localhost:8787`) — dùng cookie `gv_dev` trên HTTP local.
- Cổng Học sinh: `http://hs.localhost:8787/<slug>/<code6>`.

---

## 3. Triển khai Production lên Cloudflare Workers

### Bước 1: Tạo D1 Database & cập nhật `wrangler.jsonc`
```bash
npx wrangler d1 create ai-lop-12
```
Sao chép `database_id` trả về và điền vào `wrangler.jsonc` ở mục `d1_databases[0].database_id`.

### Bước 2: Chạy Migration lên D1 Remote
```bash
npx wrangler d1 migrations apply ai-lop-12 --remote
```

### Bước 3: Cấu hình Worker Secrets
```bash
npx wrangler secret put JWT_SECRET          # Chuỗi ngẫu nhiên >= 32 ký tự
npx wrangler secret put TEACHER_INVITE_CODE # Mã mời đăng ký giáo viên
npx wrangler secret put TURNSTILE_SECRET    # Secret key Cloudflare Turnstile
npx wrangler secret put TURNSTILE_SITE_KEY  # Site key Cloudflare Turnstile
```

### Bước 4: Gắn Custom Domains
Trên Cloudflare Dashboard (hoặc thông qua `routes` trong `wrangler.jsonc`), đảm bảo domain `pcd.lol` nằm trên cùng Cloudflare account với Worker và trỏ 2 Custom Domains:
- `gvcd.pcd.lol`
- `cdk12.pcd.lol`

### Bước 5: Build & Deploy
```bash
npm run deploy
```

---

## 4. Kiểm thử & Xác minh chất lượng

```bash
# Kiểm tra toàn bộ tệp bài giảng JSON theo Zod schema (7 cơ chế)
npm run validate:lessons

# Kiểm tra TypeScript (Client & Worker)
npx tsc --noEmit
npx tsc --noEmit -p tsconfig.worker.json

# Build toàn bộ hệ thống + tạo Service Worker PWA precache
npm run build

# Chạy bộ kiểm thử tự động (Zod, Auth/Routing, RoomDO SQLite, Core Mechanics)
npm test
```

---

## 5. Quy trình thêm nội dung `tiet_03.json` .. `tiet_12.json`

1. Tạo tệp `data/tiet_XX.json` (ví dụ `data/tiet_03.json`) tuân thủ đúng cấu trúc:
   - `lessonId`: `"tiet_03"` .. `"tiet_12"` (trùng với tên tệp `tiet_XX.json`).
   - `title`, `coreCodes`, `activities` (mỗi `id` là duy nhất trong tiết).
   - Mỗi hoạt động chọn 1 trong 7 cơ chế chuẩn (`checkpoint_gate`, `speed_quiz`, `quick_digital_card` × 7 `cardVariant`, `fact_check_live_eval` × 2 `evalVariant`, `risk_matrix_3x3`, `council_vote`, `policy_wall`, `red_team_sandbox`).
2. Chạy `npm run validate:lessons` để kiểm tra schema, ràng buộc biên chỉ số và toàn vẹn tham chiếu (`evidenceId`, `correctOrder`, `errorOptions`, `correctIndices`, ...). Script tự động cập nhật `src/catalog.generated.ts`.
3. Chạy `npm run build` và `npm test` để xác minh trước khi deploy.
