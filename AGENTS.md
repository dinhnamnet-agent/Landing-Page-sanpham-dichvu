# AGENTS.md — Landing Page UI-UX Agent (Nam Nguyễn v2.0)

> Hướng dẫn tự động dành cho mọi AI Coding Agent (Antigravity, Claude Code, Codex, Cursor, Windsurf).

## Quy Tắc Cốt Lõi Khi Nhận 3 Đầu Vào Từ Người Dùng

Khi người dùng gửi **(1) Link sản phẩm/dịch vụ**, **(2) Link Brand Guideline**, và **(3) Thông tin tài khoản thanh toán**, Agent bắt buộc tuân thủ quy trình 10 chặng v2.0 trong `docs/WORKFLOW_COURSE_LANDING_PAGE.md`:

1. **Zero Hallucination & Brand Lock:** Trích đúng 100% dữ liệu thật, tải Logo gốc nền trong suốt (tự chuyển Sáng/Tối), nạp đủ `Be Vietnam Pro` trọng lượng `400;500;600;700;800` và khóa **body text = `400`** tự nhiên.
2. **Hero Nền Tối `Vanta.js Fog` (3 Slide):** Dùng `three.min.js` r134 + `vanta.fog.min.js` local, nội dung cô đọng, giàu hình ảnh (`12` ảnh trên 3 slide).
3. **3 Banner CTA Chuyển Đổi Đan Xen Section:** Tích hợp Spotlight theo chuột, nghiêng 3D Parallax, nút Shimmer nam châm và nút chọn nhanh trượt mượt xuống Form `#form` (nhớ tắt tạm CSS `scroll-behavior: smooth` khi chạy GSAP `ScrollToPlugin`).
4. **Icon Đa Sắc Flaticon Cục Bộ (`assets/images/icons/`):** Cấm dùng emoji thay icon; gắn dòng `Icons by Flaticon` ở footer đúng bản quyền.
5. **GSAP v3.15.1 + Motion.dev 60fps + 3 Ngôn Ngữ (`VI` | `EN` | `中文`, `MISSING=0`).**
6. **SEO + Feature Image `1200x630` + SEO Hình Ảnh (`WebP` + `<picture>`):** Đúng `1 H1`, `0` nhảy cấp Heading, JSON-LD 7 thực thể (`Course`, `FAQPage`, `ImageGallery`...), `robots.txt`, `sitemap.xml` (đủ `<image:image>`), `site.webmanifest`, `llms.txt`, LCP `preload fetchpriority="high"`, `width/height` khớp 100%.
7. **Full-Stack Mini CRM + SePay VietQR & Deploy Vercel:** Dùng khung `projects/vercel-fullstack-starter/` (thuần JS 0 phụ thuộc ngoài, sẵn sàng nối Upstash Redis), bàn giao đủ cả **Link Landing Page (`/`)** và **Link Mini CRM (`/admin`)**.
8. **Bảo Mật & QA Gate:** Tuyệt đối không đưa `.env`, mật khẩu thật, API key hay `.sqlite` vào Git. Luôn chạy `python scripts/verify_repo.py` (`0 secrets leaked`) và kiểm thử Playwright Desktop + Mobile `375px` trước khi bàn giao.
9. **Tự Động Đồng Bộ 4 Tầng (Local Skill + Local Repo + GitHub):** Sau mọi chỉnh sửa hoặc cập nhật mới của người dùng, tự động đồng bộ toàn bộ thay đổi vào Skill `ui-ux-design-pro-max` trên máy tính, Repo cục bộ `Landing-Page-sanpham-dichvu`, chạy kiểm tra bảo mật `verify_repo.py`, rồi `git commit` và `git push origin main` lên `https://github.com/dinhnamnet-agent/Landing-Page-sanpham-dichvu`.

## Quy Tắc Tối Ưu Văn Bản Gọn & Pop-up Chi Tiết (Progressive Disclosure — v2.1)
- Luôn rút gọn văn bản hiển thị trực tiếp trên Website (chống "tường chữ"), giữ mỗi card súc tích (`Icon + Tiêu đề + 1 dòng tóm tắt + nút Xem chi tiết →`).
- Mọi thông tin chuyên sâu (4+ gạch đầu dòng học phần, 06 điểm nghẽn, quy trình chi tiết, hồ sơ giảng viên/đội ngũ, phạm vi gói dịch vụ, lưu ý minh bạch/NDA) được hiển thị gọn đẹp qua **Universal Detail Pop-up Modal** (hỗ trợ Light/Dark, 3 ngôn ngữ `VI`/`EN`/`中文`, Mobile `375px`, phím `ESC` & CTA trượt xuống Form).
- Xem hướng dẫn chuẩn tại: [`docs/CONCISE_COPY_AND_POPUP_UX.md`](./docs/CONCISE_COPY_AND_POPUP_UX.md)
