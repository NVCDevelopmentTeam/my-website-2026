// Chạy ở thư mục gốc project:  node cleanup.mjs
// Xóa ảnh trùng lặp / không dùng (code và CMS chỉ dùng static/img/) và file server load không còn cần.
// Chạy được trên Windows, macOS, Linux.
import { rmSync, existsSync } from 'node:fs'

const files = [
  'static/logo.svg',
  'static/favicon.svg',
  'static/og-image.jpg',
  'static/apple-touch-icon.png',
  'static/pwa-192x192.png',
  'static/pwa-512x512.png',
  'static/maskable-512x512.png',
  'src/lib/assets',
  // chỉ trả về `description`, giờ lấy ở client: bỏ file này để trang Liên hệ không phải tải thêm __data.json
  'src/routes/(app)/contact/+page.server.js'
]

for (const f of files) {
  if (!existsSync(f)) continue
  rmSync(f, { recursive: true, force: true })
  console.log('đã xóa', f)
}
