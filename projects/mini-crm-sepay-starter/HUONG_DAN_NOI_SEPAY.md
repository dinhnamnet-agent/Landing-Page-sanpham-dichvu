# Hướng Dẫn Kết Nối Mini CRM Với SePay (Tài Khoản ACB `51982139`)

Mini CRM tự build của **New Plus Media** chạy hoàn toàn độc lập bằng **Node.js + SQLite** (không cần cài MySQL hay phần mềm nặng), phục vụ cùng lúc:
- **Website khóa học:** `http://localhost:3838/`
- **Trang Quản trị Mini CRM:** `http://localhost:3838/admin`
- **Cổng nhận biến động SePay:** `POST /api/webhook/sepay`

---

## Bước 1: Chạy thử trên máy tính của bạn (Mất 10 giây)
1. Nhấp đúp file **`start-crm.bat`** trong thư mục `d:\AI AGENT\BLACK AGENT\mini-crm-new-plus-media\`.
2. Trình duyệt tự mở `http://localhost:3838/admin` -> Đăng nhập bằng tài khoản/mật khẩu ghi trong file **`.env`** cùng thư mục (mặc định khi khởi tạo lần đầu: `admin` / `CHANGE_ME_STRONG_PASSWORD` — bạn nên mở `.env` bằng Notepad đổi mật khẩu riêng trước khi đưa lên mạng!).
3. Mở thêm tab `http://localhost:3838/`, điền thử 1 khách hàng mẫu rồi bấm **Gửi đăng ký & xem thông tin VietQR**.
4. Quay lại Mini CRM -> vào mục **Giả lập SePay** -> chọn khách vừa đăng ký -> bấm **Bắn giao dịch SePay giả lập**.
5. Quay lại tab Website khóa học -> bấm **Kiểm tra trạng thái thanh toán** -> Hệ thống lập tức báo xanh **"Đã xác nhận thanh toán thành công!"**

---

## Bước 2: Đưa cổng nhận SePay ra Internet HTTPS (Chọn 1 trong 2 cách)

Vì SePay là dịch vụ trên Internet, SePay cần một địa chỉ **`https://...`** công khai để bắn tín hiệu khi có tiền vào tài khoản ACB `51982139`.

### Cách A — Miễn phí & Nhanh nhất bằng Cloudflare Tunnel (`cloudflared`) ngay trên máy bạn:
1. Tải `cloudflared` (miễn phí từ Cloudflare) hoặc chạy 1 lệnh PowerShell khi Mini CRM đang bật:
   ```powershell
   cloudflared tunnel --url http://localhost:3838
   ```
2. Cloudflare sẽ cấp ngay 1 đường link HTTPS công khai dạng `https://xxxx.trycloudflare.com` (hoặc gắn tên miền riêng như `https://crm.npm.vn` với Cloudflare Tunnel cố định miễn phí!).

### Cách B — Đưa lên VPS / Cloud Hosting (Chạy 24/7 kể cả khi tắt máy tính cá nhân):
- Tải cả 2 thư mục `mini-crm-new-plus-media/` và `website-phat-trien-kinh-doanh-ai-pro-max/` lên VPS (hoặc Render / Railway), đặt biến môi trường `.env` và gắn tên miền HTTPS (ví dụ `https://ai.npm.vn`).

---

## Bước 3: Dán đường dẫn Webhook vào Trang quản trị SePay (`my.sepay.vn`)
1. Vào **https://my.sepay.vn** -> chọn mục **Tích hợp Webhooks** -> bấm **Thêm Webhook**.
2. Điền đúng 5 thông số sau:
   - **Tên Webhook:** `New Plus Media Mini CRM`
   - **Tài khoản ngân hàng:** Chọn tài khoản **ACB - `51982139`**
   - **Sự kiện:** Chọn **Có tiền vào** (`In`)
   - **URL nhận Webhook:** `https://<ten-mien-cua-ban>/api/webhook/sepay`
   - **Kiểu xác thực:** Chọn **API Key** -> dán đúng giá trị `SEPAY_API_KEY` nằm trong file `.env` của Mini CRM *(SePay sẽ gửi header `Authorization: Apikey <SEPAY_API_KEY>` khớp 100% với Mini CRM)*.
3. Bấm **Lưu** -> chuyển khoản thử `2.000đ` với nội dung `KDAI <SĐT khách vừa đăng ký>` để nghiệm thu thực tế!
