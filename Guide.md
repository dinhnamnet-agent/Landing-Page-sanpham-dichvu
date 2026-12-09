# Hướng Dẫn Sử Dụng Bộ Repo Agent — Landing Page UI-UX Agent (Nam Nguyễn v2.0)

> Tài liệu hướng dẫn chi tiết, dễ hiểu dành cho người không chuyên kỹ thuật. Giúp anh quản lý vị trí thư mục Repo trên máy, nắm rõ **từng Skill trong hệ thống dùng cho tình huống nào**, và tái sử dụng ngay chỉ bằng **3 đầu vào** (Link sản phẩm/dịch vụ + Link Brand Guideline + Thông tin thanh toán).

---

## 1. Bộ Repo Agent nằm ở đâu trên máy tính?

Toàn bộ hệ thống đã được đồng bộ sạch 100% (`0` rò rỉ mật khẩu/API key) tại **2 vị trí chính**:

| Thành phần | Đường dẫn chính xác trên máy tính | Mục đích |
| :--- | :--- | :--- |
| **Repo Agent chuẩn GitHub (để đưa lên GitHub / cài đa nền tảng)** | `d:\AI AGENT\BLACK AGENT\Landing-Page-sanpham-dichvu\` | Bộ Repo hoàn chỉnh gồm 14 thư mục chuẩn, tài liệu `Guide.md`, bộ cài `cli/index.js`, bản xem trước `preview/`, 3 bộ starter (`course-landing-starter`, `mini-crm-sepay-starter`, `vercel-fullstack-starter`). |
| **Skill đang hoạt động trực tiếp trên Antigravity** | `C:\Users\LG\.gemini\config\skills\ui-ux-design-pro-max\` | Skill `ui-ux-design-pro-max` đã cập nhật Module `07_nam-nguyen-course-landing-pro-max` v2.0 + Brand Guideline `Nguyễn Đình Nam - AI Marketing`. |
| **Dự án Website khóa học bản đang chạy** | `d:\AI AGENT\BLACK AGENT\website-phat-trien-kinh-doanh-ai-pro-max\` | Bản Website khóa học hoàn chỉnh (Landing Page + SEO + WebP + 24 Icon Flaticon + 3 CTA Banner + Vanta.js Fog). |
| **Gói Full-Stack đã deploy lên Vercel** | `d:\AI AGENT\BLACK AGENT\vercel-khoa-hoc-ai-phat-trien-kinh-doanh\` | Bản đóng gói sẵn Landing Page + Mini CRM Serverless đã chạy thực tế trên Vercel. |

---

## 2. Bộ Repo Agent gồm có những Skill nào & Cách dùng từng Skill theo từng tình huống

### A. Các Skill có sẵn TRỰC TIẾP bên trong Bộ Repo Agent & `ui-ux-design-pro-max`

| STT | Tên Skill / Module | Đường dẫn trong hệ thống | Dùng cho tình huống nào? | Câu lệnh gọi nhanh |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **`Landing-Page-sanpham-dichvu`** *(Skill tổng điều phối chính trong Repo)* / **`07_nam-nguyen-course-landing-pro-max`** *(Module 07 trên Antigravity)* | `.claude/skills/Landing-Page-sanpham-dichvu/` & `skills/07_nam-nguyen-course-landing-pro-max/` | **Dùng làm mặc định cho mọi Landing Page sản phẩm / dịch vụ / khóa học mới** khi có đủ 3 đầu vào: Link sản phẩm + Link Brand Guideline + Thông tin thanh toán. Tự động chạy trọn bộ 10 chặng từ thiết kế, Vanta.js Fog, 3 CTA Banner, Flaticon, GSAP, 3 ngôn ngữ, SEO + WebP đến Mini CRM & Vercel. | `/Landing-Page-sanpham-dichvu Dùng Module 07 thiết kế Landing Page mới từ 3 link sau...` |
| **2** | **`01_ui-ux-pro-max`** *(Lõi thiết kế 194 ngành — nguồn `nextlevelbuilder/ui-ux-pro-max-skill`)* | `src/ui-ux-pro-max/` & `skills/01_ui-ux-pro-max/` | Khi thiết kế **ngành nghề mới hoàn toàn** (Y tế, Bất động sản, Fintech, Giáo dục, SaaS, Mỹ phẩm, Nhà hàng...) cần tra cứu bảng màu, cặp font chữ, phong cách UI (`80` styles, `141` luật UX) và tránh lỗi thiết kế phổ biến. | `Chạy scripts/search.py tra cứu phong cách UI/UX phù hợp cho ngành [tên ngành]...` |
| **3** | **`02_design-system-tokens`** | `skills/02_design-system-tokens/` | Khi cần **đồng bộ hóa bộ nhận diện thương hiệu (Brand Guideline)** thành biến CSS (`--color-*`, `--font-*`, Light/Dark Mode tương phản cao, cỡ chữ, độ đậm body text `400` tự nhiên). | `Áp dụng Design Tokens từ link Brand Guideline này cho toàn trang web...` |
| **4** | **`03_ui-styling-shadcn`** | `skills/03_ui-styling-shadcn/` | Khi cần thiết kế **giao diện ứng dụng quản trị (Mini CRM, Dashboard, bảng lọc Lead, Form, Modal, Drawer)** gọn gàng, sạch sẽ, dễ thao tác trên cả máy tính và điện thoại. | `Thiết kế giao diện bảng quản lý Lead/đơn hàng Mini CRM theo chuẩn tối giản, dễ dùng...` |
| **5** | **`04_awesome-brand-design-md`** | `skills/04_awesome-brand-design-md/` | Khi muốn tham khảo **phong cách thiết kế của các thương hiệu công nghệ hàng đầu** (`Stripe`, `Linear`, `Vercel`, `Apple`, `Notion`...) để nâng tầm sự sang trọng của trang web. | `Lấy cảm hứng bố cục và khoảng trắng tinh tế kiểu Stripe/Linear cho trang dịch vụ này...` |
| **6** | **`05_frontend-art-direction`** | `skills/05_frontend-art-direction/` | Khi cần nâng cấp **phần nhìn & chuyển động nghệ thuật**: Hero nền tối Gradient + **Vanta.js Fog**, bố cục ảnh Bento 12 ảnh, **3 Banner CTA đan xen**, hiệu ứng ánh sáng Spotlight & 3D Tilt. | `Thiết kế lại Hero banner nền tối Vanta.js Fog và chèn 3 Banner CTA giàu hình ảnh đan xen...` |
| **7** | **`06_anti-ai-slop-and-patterns`** | `skills/06_anti-ai-slop-and-patterns/` | Khi muốn **rà soát loại bỏ cảm giác "web AI làm ẩu"** (cấm dùng emoji thay icon, dùng **24 Icon Flaticon** thật, không chữ đậm tràn lan, ảnh thật 100%, không tràn ngang trên Mobile `375px`). | `Rà soát chống lỗi giao diện AI, thay toàn bộ biểu tượng bằng Icon Flaticon và kiểm tra Mobile 375px...` |

### B. Các Skill chuyên sâu phối hợp cùng `ui-ux-design-pro-max` trong Antigravity

Khi chạy trên máy Antigravity của anh, AI Agent còn tự động gọi thêm các Skill chuyên ngành sau theo từng nhu cầu mở rộng:

| Skill phối hợp | Khi nào dùng? |
| :--- | :--- |
| **`claude-seo`** *(gồm `seo-audit`, `seo-schema`, `seo-images`, `seo-geo`)* | Tối ưu hóa **SEO tổng thể**, tạo **Ảnh đại diện `1200x630` (Feature Image)**, chuẩn hóa `<title>`, thẻ Meta, `hreflang`, cây thẻ `H1 -> H2 -> H3 -> H4`, **Schema JSON-LD** (`Course`, `FAQPage`, `ImageGallery`), **SEO Hình ảnh (`WebP` + `<picture>` + LCP + CLS=0)** và file **`robots.txt`, `sitemap.xml`, `llms.txt`**. |
| **`gsap-skills`** | Tùy biến hoặc bổ sung các hiệu ứng chuyển động 60fps bằng **GSAP v3.15.1** (`ScrollTrigger`, `Flip`, `ScrollToPlugin`, `DrawSVGPlugin`, hiệu ứng cuộn mượt xuống Form, spotlight theo chuột). |
| **`ui-ux-cro-auditor`** | Kiểm toán độc lập trải nghiệm người dùng, tỷ lệ chuyển đổi (CRO) của các **Banner CTA**, độ tương phản Sáng/Tối chuẩn WCAG 2.2 và chụp ảnh kiểm tra trên Mobile `375px`. |
| **`brand-editorial-graphic-studio`** | Khi cần thiết kế thêm **Logo SVG**, Banner quảng cáo Facebook/Zalo, Ảnh Feature Image `1200x630` hoặc hồ sơ báo giá PDF đồng bộ Brand Guideline. |
| **`design-landingpage-vip-v2`** & **`html-to-webcake`** | Khi cần chuyển nhanh trang HTML sang định dạng `.pke` đưa lên **Webcake**, hoặc tích hợp thêm luồng VietQR / Webhook CAPI nâng cao. |

---

## 3. Công Thức "3 Đầu Vào" — Cách Dùng Nhanh Cho Mọi Dự Án Mới

Từ bây giờ, mỗi khi anh có **sản phẩm, dịch vụ hoặc khóa học mới**, anh chỉ cần mở Antigravity (hoặc Claude / ChatGPT đã cài Repo này) và dán mẫu câu lệnh sau:

```text
/Landing-Page-sanpham-dichvu
Dùng trọn bộ quy trình 10 chặng v2.0 (Module 07 - Landing-Page-sanpham-dichvu) kết hợp Skill claude-seo & gsap-skills để thiết kế và triển khai Landing Page + Mini CRM mới cho tôi từ 3 đầu vào sau:

1. Link sản phẩm / dịch vụ / khóa học:
   [Dán link Google Docs / Notion / Website tại đây]

2. Link bộ nhận diện thương hiệu (Brand Guideline):
   [Dán link Notion / PDF Brand Guideline — hoặc ghi "Dùng mặc định Brand Guideline Nguyễn Đình Nam - AI Marketing"]

3. Thông tin tài khoản thanh toán:
   - Ngân hàng: [Ví dụ: ACB - Chi nhánh Bến Thành]
   - Số tài khoản: [Ví dụ: 51982139]
   - Chủ tài khoản: [Ví dụ: NGUYEN DINH NAM]
   - Mã nội dung chuyển khoản SePay: [Ví dụ: KDAI hoặc tên mã khóa/sản phẩm mới]

Yêu cầu đóng gói đầy đủ theo chuẩn v2.0:
- Hero nền tối Gradient + hiệu ứng Vanta.js Fog (3 slide, ít chữ, nhiều ảnh)
- Giao diện Sáng/Tối tương phản cao, chữ nội dung Be Vietnam Pro nét thường 400
- Chèn 3 Banner CTA chuyển đổi đan xen giữa các Section có hiệu ứng JS/GSAP
- Chèn bộ Icon đa sắc từ Flaticon tương ứng từng nội dung
- Đủ 3 ngôn ngữ (Tiếng Việt mặc định, Tiếng Anh, Tiếng Trung)
- Tối ưu SEO toàn diện (Ảnh Feature Image 1200x630, Title, Meta, H1-H4, JSON-LD, sitemap.xml, robots.txt, llms.txt) và SEO Hình ảnh (WebP + <picture> + LCP preload + ImageGallery)
- Kết nối Mini CRM + SePay VietQR và đóng gói sẵn để tải lên Vercel (gửi lại cả Link Landing Page và Link Mini CRM).
```

---

## 4. Quy Trình 10 Chặng Tự Động Trong Bộ Repo v2.0

Mọi tính năng anh đã hoàn thiện trong suốt phiên làm việc đều đã được khóa cứng vào bộ Repo:

1. **Brand Guideline Lock:** Logo gốc trong suốt tự đổi Sáng/Tối, bảng màu Navy-Cyan-Blue-Violet, phông `Be Vietnam Pro 400-800` (body text nét `400` dễ đọc).
2. **Hero 3 Slide Nền Tối + WebGL `Vanta.js Fog`:** `three.min.js` r134 + `vanta.fog.min.js` đổi màu mượt theo slide, tối đa hóa hình ảnh thực tế.
3. **3 Banner CTA Đan Xen Các Section:** Spotlight theo chuột, nghiêng 3D Parallax, nút Shimmer nam châm, chip chọn nhanh hình thức trượt mượt xuống Form `#form`.
4. **24 Icon Flaticon Cục Bộ (`assets/images/icons/`):** Không hotlink ngoài, gắn 1-1 cho từng thẻ nội dung, có ghi nguồn `Icons by Flaticon` đúng bản quyền.
5. **GSAP v3.15.1 + 14 Hiệu Ứng Motion.dev 60fps:** Chạy mượt offline-safe, không lỗi xung đột cuộn trang.
6. **Đa Ngôn Ngữ 3 Thứ Tiếng (`VI` | `EN` | `中文`):** `100%` nội dung (`MISSING=0`), link chia sẻ `?lang=en` và `?lang=zh`.
7. **SEO Tổng Thể & AI Search (GEO):** Feature Image `1200x630`, Title/Meta chuẩn ký tự, `canonical`, `hreflang`, đúng `1 H1 -> 8 H2 -> H3 -> H4` (`0` nhảy cấp), Schema JSON-LD 7 thực thể (`Course`, `FAQPage`, `Person`, `EducationalOrganization`, `WebPage`, `BreadcrumbList`, `ImageGallery`), `robots.txt`, `sitemap.xml`, `site.webmanifest`, `llms.txt`.
8. **SEO Hình Ảnh Toàn Trang:** 20 ảnh **WebP** nhẹ hơn **`42.2%`**, 38 thẻ `<picture>` có `.jpg` dự phòng, LCP `preload` + `fetchpriority="high"`, `width/height` khớp 100% (`CLS=0`), 16 ảnh khai báo trong Image Sitemap.
9. **Full-Stack Mini CRM + SePay VietQR & Deploy Vercel:** Gồm cả bản Local (`projects/mini-crm-sepay-starter/`) và bản **Vercel Serverless** (`projects/vercel-fullstack-starter/` — sẵn sàng nối thêm Upstash Redis / Vercel Storage khi cần lưu dữ liệu đám mây vĩnh viễn).
10. **Kiểm Thử Playwright & Mắt Thật:** Test tự động Desktop `1440px` (Sáng/Tối), Mobile `375px` (`VI/EN/ZH`, `0px` tràn ngang), tải `.webp` thực tế, quét bảo mật `0 secrets leaked` trước khi bàn giao.

---

## 5. Cách Đưa Repo Lên GitHub & Cài Đặt Trên Các Nền Tảng AI

### 5.1. Đưa Repo lên GitHub (4 bước)
1. Vào https://github.com -> bấm dấu **`+`** góc phải -> chọn **New repository**.
2. Đặt tên: `Landing-Page-sanpham-dichvu` -> không tích tạo README -> bấm **Create repository**.
3. Mở **PowerShell** và chạy:
   ```powershell
   cd "d:\AI AGENT\BLACK AGENT\Landing-Page-sanpham-dichvu"
   git remote add origin https://github.com/<TEN-GITHUB-CUA-ANH>/Landing-Page-sanpham-dichvu.git
   git push -u origin main
   ```
4. Tải lại trang GitHub là toàn bộ 14 thư mục chuẩn đã xuất hiện đầy đủ.

### 5.2. Cài đặt trên Antigravity / Claude Code / ChatGPT / Cursor
- **Antigravity (máy mới):** `node cli/index.js --ai antigravity`
- **Claude Code:** `/plugin marketplace add <TEN-GITHUB>/Landing-Page-sanpham-dichvu` rồi `/plugin install Landing-Page-sanpham-dichvu` (hoặc `node cli/index.js --ai claude`).
- **ChatGPT (Custom GPT / Projects):** Dán nội dung tệp `chatgpt-instructions.md` vào ô **Instructions** và tải lên 4 tệp trong **Knowledge**: `docs/WORKFLOW_COURSE_LANDING_PAGE.md`, `docs/BRAND_ASSETS_NAM_NGUYEN.md`, `stack/html-vanilla-gsap-motion.md`, `stack/multilang-i18n-vi-en-zh.md`.
- **Cursor / Codex / Windsurf / Tất cả cùng lúc:** `node cli/index.js --ai all`

---

## 6. Cách Triển Khai Nhanh Lên Vercel & Kiểm Tra Bảo Mật

- **Triển khai từ bản mẫu Vercel (`projects/vercel-fullstack-starter/`):**
  1. Đặt toàn bộ file Landing Page + `admin.html` vào thư mục `public/`.
  2. Nén thư mục dự án thành tệp `.zip` (hoặc đẩy lên GitHub) rồi kéo thả vào https://vercel.com/new.
  3. Vào **Project Settings -> Environment Variables** trên Vercel để cài các biến bảo mật riêng (`ADMIN_USER`, `ADMIN_PASSWORD`, `SEPAY_API_KEY`, `SESSION_SECRET`).
  4. *(Khuyến nghị cho vận hành thực tế lâu dài)*: Bấm tab **Storage** trên Vercel -> kết nối miễn phí **Upstash Redis** (tự động cấp `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN`) -> `lib/store.js` sẽ **tự động lưu danh sách Lead & Giao dịch vĩnh viễn trên đám mây** mà không cần sửa thêm dòng code nào!
- **Kiểm định bảo mật Repo trước khi đẩy GitHub:**
  ```powershell
  cd "d:\AI AGENT\BLACK AGENT\Landing-Page-sanpham-dichvu"
  python scripts/verify_repo.py
  ```
  Kết quả `REPO_VERIFY_ALL_PASS` và `0 secrets leaked` xác nhận Repo hoàn toàn an toàn.


---

## Phụ Lục Chuyên Biệt — Cấu Trúc 8 Mục Landing Page Sản Phẩm & Dịch Vụ

Xem đặc tả chi tiết đầy đủ 7 vị trí từ khóa chính (`[Từ khóa chính]⁽¹⁾..⁽⁷⁾`), Bảng FAB Matrix, Bảng Gói Dịch Vụ (Starter/Pro/Enterprise), Quy trình 4–5 bước, Case Studies, NDA và Urgency CTA tại: [`docs/CAU_TRUC_LANDING_PAGE_SANPHAM_DICHVU.md`](./docs/CAU_TRUC_LANDING_PAGE_SANPHAM_DICHVU.md).

## Quy Tắc Tối Ưu Văn Bản Gọn & Pop-up Chi Tiết (Progressive Disclosure — v2.1)
- Luôn rút gọn văn bản hiển thị trực tiếp trên Website (chống "tường chữ"), giữ mỗi card súc tích (`Icon + Tiêu đề + 1 dòng tóm tắt + nút Xem chi tiết →`).
- Mọi thông tin chuyên sâu (4+ gạch đầu dòng học phần, 06 điểm nghẽn, quy trình chi tiết, hồ sơ giảng viên/đội ngũ, phạm vi gói dịch vụ, lưu ý minh bạch/NDA) được hiển thị gọn đẹp qua **Universal Detail Pop-up Modal** (hỗ trợ Light/Dark, 3 ngôn ngữ `VI`/`EN`/`中文`, Mobile `375px`, phím `ESC` & CTA trượt xuống Form).
- Xem hướng dẫn chuẩn tại: [`docs/CONCISE_COPY_AND_POPUP_UX.md`](./docs/CONCISE_COPY_AND_POPUP_UX.md)
