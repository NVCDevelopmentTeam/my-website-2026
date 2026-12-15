import { abs } from '#lib/utils/schema.js'
import { escapeXml } from '#lib/utils/escapeXml.js'
import { categories, file, newest, pages, posts, tags } from '#lib/utils/content.js'

export const prerender = true
export const trailingSlash = 'never'

const url = (/** @type {string} */ path, lastmod = '') =>
  `<url><loc>${escapeXml(abs(path))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`

// `lastmod` only where it is true (Google ignores changefreq and priority, and distrusts a lastmod that lies)
export const GET = () =>
  file(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
  url('/', newest()),
  url('/blog', newest()),
  ...pages.filter(({ slug }) => slug !== 'index').map(({ slug }) => url(`/${slug}`)),
  ...posts.map(({ slug, metadata: m }) => url(`/blog/${slug}`, m.updated || m.date)),
  ...categories.map(({ metadata: m }) => url(`/blog/category/${m.slug}`)),
  ...tags.map(({ slug }) => url(`/blog/tag/${slug}`))
].join('\n')}
</urlset>`,
    'application/xml'
  )
