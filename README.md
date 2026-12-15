# Góc thư giãn

Blog tiếng Việt của Coding Nguyễn (A11y Tester): lan tỏa năng lượng tích cực qua chia sẻ về lập trình, a11y và cuộc sống.
Site **tĩnh hoàn toàn** (SvelteKit + Svelte 5, `adapter-static`), chạy trên Netlify, soạn bài bằng Sveltia CMS tại `/admin`.

## Lệnh

| Lệnh                          | Việc                                                    |
| ----------------------------- | ------------------------------------------------------- |
| `pnpm install`                | Cài thư viện                                            |
| `pnpm dev`                    | Chạy thử (không có Netlify Functions, Forms, Image CDN) |
| `pnpm build` / `pnpm preview` | Dựng và xem bản production                              |
| `pnpm lint` / `pnpm check`    | Kiểm tra định dạng, ESLint và kiểu                      |

## Thư mục

- `src/lib/config.js`: **mọi thông tin của site** (tên, khẩu hiệu, mô tả, màu, mạng xã hội, mã xác minh Google/Bing). Sửa ở đây, mọi trang, JSON-LD, RSS, `llms.txt` và manifest tự theo.
- `src/lib/contents/posts|pages/*.md`: nội dung, viết bằng Markdown chuẩn (CommonMark); mdsvex tự chuyển sang cú pháp của nó lúc dựng.
- `static/img/`: **mọi ảnh và icon** (CMS tải ảnh lên đây). Gom một thư mục để `netlify.toml` chỉ cần một quy tắc cache: Netlify bỏ qua mọi thứ sau dấu `*` đầu tiên, nên không thể viết `/*.png`.
- `src/routes/(app)/`: trang, và các tệp cho máy sinh lúc dựng: `sitemap.xml`, `rss.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `manifest.json`, `.well-known/security.txt`, và bản Markdown của từng trang (`/blog/<bài>.md`).
- `netlify/functions/`: `engagement.mjs` (lượt thích/đọc, lưu trong Netlify Blobs), `on-deploy.mjs` (báo IndexNow cho Bing sau mỗi lần deploy).
- `netlify.toml` (header, cache), `static/_redirects` (chuyển hướng), `mdsvex.config.js` (Markdown), `vite.config.js` (build, CSP, preload).

## Đăng bài và ảnh

Vào `/admin`, hoặc thêm tệp `.md` vào `src/lib/contents/posts/`. Mô tả meta lấy từ `description` trong frontmatter, nếu bỏ trống thì lấy đoạn đầu bài. Ảnh `/img/...` trong bài tự có `srcset` qua Netlify Image CDN (đúng cỡ, WebP/AVIF) ở bản production.
Nén ảnh trước khi tải lên: nền và ảnh minh họa dùng AVIF/WebP, ảnh chia sẻ `og-image.jpg` là JPEG 1200×630.

## Cần làm một lần trên Netlify

1. **Forms**: form liên hệ là Netlify Forms. Vào _Forms → contact → Notifications_ để nhận thư qua email.
2. **OAuth cho CMS**: _Access & security → OAuth → GitHub_ (xem `src/routes/admin/+page.js`).
3. **Google Search Console / Bing Webmaster Tools**: lấy mã "HTML tag", dán vào `verification` trong `config.js`, rồi gửi `sitemap.xml`.

## Bảo mật

Header ở `netlify.toml`; **Content Security Policy** do SvelteKit ghi vào từng trang (`csp` trong `vite.config.js`, script theo hash). Site không tải gì từ nguồn khác, nên không cho phép gì khác. Muốn nhúng dịch vụ ngoài (video, quảng cáo), thêm nguồn của nó vào đúng chỉ thị (`frame-src`, `script-src`...). `/admin` được miễn CSP (xem `hooks.server.js`).

## Những quy tắc để không làm hỏng trải nghiệm

- Menu: popup dưới 1024 px (`64em`), thanh menu từ 1024 px. "Trang chủ" không đứng đầu hay cuối menu, và gốc breadcrumb ẩn dưới 1024 px, để WAVE không báo "Redundant link" với logo.
- Chế độ tối: mặc định sáng, chỉ lưu trong phiên (`sessionStorage`), không theo hệ điều hành.
- Code mới: `svelte-check` 0 lỗi, axe 0 vi phạm, Lighthouse 100, không vi phạm CSP trong console.
