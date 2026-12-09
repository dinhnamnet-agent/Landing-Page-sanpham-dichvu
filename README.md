# Landing-Page-sanpham-dichvu — Skill Chuyên Thiết Kế Landing Page Sản Phẩm & Dịch Vụ Kinh Doanh (v2.0)

Skill chuyên biệt được nhân bản từ bộ khung [`Landing-Page-UI-UX-Agent-Nam-Nguyen`](https://github.com/dinhnamnet-agent/Landing-Page-UI-UX-Agent-Nam-Nguyen) và tích hợp trọn bộ **Cấu Trúc Landing Page Sản Phẩm - Dịch Vụ Chuẩn SEO 8 Mục + 7 Vị Trí Từ Khóa Chính (`[Từ khóa chính]⁽¹⁾..⁽⁷⁾`)**.

## Cách Sử Dụng Nhanh

Khi cần xây dựng nội dung và thiết kế trọn bộ Landing Page cho một **Sản phẩm / Dịch vụ kinh doanh**, chỉ cần đưa vào thông tin sau và gọi Skill **`Landing-Page-sanpham-dichvu`**:

```text
/Landing-Page-sanpham-dichvu
Thiết kế trọn bộ Landing Page + Mini CRM cho sản phẩm/dịch vụ sau:
- Link sản phẩm / dịch vụ: [Dán link Google Docs / Notion / Website tại đây]
- Từ khóa chính (SEO): [Nhập cụm từ khóa chính cần phân bổ đủ 7 vị trí ⁽¹⁾..⁽⁷⁾]
- (Tùy chọn) Link bộ nhận diện thương hiệu Branding Guideline: [Bỏ trống sẽ dùng mặc định Nguyễn Đình Nam]
- (Tùy chọn) Thông tin tài khoản thanh toán: [Bỏ trống sẽ dùng mặc định ACB 51982139 - NGUYEN DINH NAM]
```

## Cấu Trúc 8 Mục Chuẩn & 7 Vị Trí Từ Khóa Bắt Buộc

1. **💼 Tiêu đề chuẩn SEO & Đánh trúng vấn đề nóng (`The Hook & Pain`):** `H1` chứa **`[Từ khóa chính]⁽¹⁾`**, Sapo 3–4 dòng (100 từ đầu) chứa **`[Từ khóa chính]⁽²⁾`** + Agitation nỗi đau cũ.
2. **🚀 Giải pháp đột phá (`Method & 3 Pillars`):** `H2` chứa **`[Từ khóa chính]⁽³⁾`**, định vị *Turnkey Solution* + 3 trụ cột giá trị (Phương pháp luận độc quyền · Đội ngũ chuyên trách · Cá nhân hóa).
3. **📊 Bảng Ma Trận FAB (`Tính năng dịch vụ → Giá trị doanh nghiệp nhận lại`):** Bóc tách rõ ROI đo lường được.
4. **💼 Bảng So Sánh Các Gói Dịch Vụ (`Service Packages`):** Starter / Pro / Enterprise + lồng ghép **`[Từ khóa chính]⁽⁴⁾`**.
5. **⚙️ Quy Trình Triển Khai 4–5 Bước Minh Bạch:** Chứa **`[Từ khóa chính]⁽⁵⁾`** (`Audit & Discovery → Strategy & Blueprint → Execution & Handover → Optimization & Review`).
6. **📊 Bằng Chứng Xác Thực & Case Studies:** 1–2 Case Study định lượng + Chứng nhận/Đối tác tiêu biểu.
7. **🛡️ Cam Kết Chất Lượng & Bảo Hành Không Rủi Ro (`Risk Reversal`):** Chứa **`[Từ khóa chính]⁽⁶⁾`**, hoàn tiền 100%/hiệu chỉnh chuẩn KPI + Bảo mật NDA 100%.
8. **📞 Ưu Đãi Thúc Đẩy & Kêu Gọi Hành Động (`Urgency & CTA`):** Giới hạn slot/tháng + Quà tặng tư vấn 1:1 60 phút + CTA chứa **`[Từ khóa chính]⁽⁷⁾`**.

Xem đặc tả đầy đủ tại: [`docs/CAU_TRUC_LANDING_PAGE_SANPHAM_DICHVU.md`](./docs/CAU_TRUC_LANDING_PAGE_SANPHAM_DICHVU.md)

## Hệ Sinh Thái UI/UX & Công Nghệ Tích Hợp Sẵn (v2.0)
- **Hero nền tối Gradient + WebGL `Vanta.js Fog`** (3 slide tương thích di động) + **3 Banner CTA đan xen**.
- **24 Icon Flaticon cục bộ** + biểu tượng trực quan (`💼, 📊, 🚀, ⚙️, 🛡️, 📞`) + phông **Be Vietnam Pro `400`** tự nhiên.
- **GSAP v3.15.1 + 14 Hiệu ứng Motion.dev 60fps + 3 Ngôn ngữ (`VI` | `EN` | `中文`)**.
- **SEO Toàn diện (`Service`, `Product`, `AggregateOffer`, `HowTo`, `FAQPage`, OG `1200x630`, WebP + `<picture>`) + Mini CRM & SePay VietQR deploy Vercel**.

## Tải & Cài Đặt Nhanh
- **Link Repo GitHub:** https://github.com/dinhnamnet-agent/Landing-Page-sanpham-dichvu
- **Tải trực tiếp tệp `.zip`:** https://github.com/dinhnamnet-agent/Landing-Page-sanpham-dichvu/archive/refs/heads/main.zip
- **Hướng dẫn sử dụng chi tiết:** [`Guide.md`](./Guide.md)

```bash
git clone https://github.com/dinhnamnet-agent/Landing-Page-sanpham-dichvu.git
cd Landing-Page-sanpham-dichvu
node cli/index.js --ai antigravity   # Hoặc: claude | cursor | codex | windsurf | all
```

## Quy Tắc Tối Ưu Văn Bản Gọn & Pop-up Chi Tiết (Progressive Disclosure — v2.1)
- Luôn rút gọn văn bản hiển thị trực tiếp trên Website (chống "tường chữ"), giữ mỗi card súc tích (`Icon + Tiêu đề + 1 dòng tóm tắt + nút Xem chi tiết →`).
- Mọi thông tin chuyên sâu (4+ gạch đầu dòng học phần, 06 điểm nghẽn, quy trình chi tiết, hồ sơ giảng viên/đội ngũ, phạm vi gói dịch vụ, lưu ý minh bạch/NDA) được hiển thị gọn đẹp qua **Universal Detail Pop-up Modal** (hỗ trợ Light/Dark, 3 ngôn ngữ `VI`/`EN`/`中文`, Mobile `375px`, phím `ESC` & CTA trượt xuống Form).
- Xem hướng dẫn chuẩn tại: [`docs/CONCISE_COPY_AND_POPUP_UX.md`](./docs/CONCISE_COPY_AND_POPUP_UX.md)
