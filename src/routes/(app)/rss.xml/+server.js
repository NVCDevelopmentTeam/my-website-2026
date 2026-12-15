import { siteConfig as site } from '#lib/config.js'
import { abs } from '#lib/utils/schema.js'
import { escapeXml as x } from '#lib/utils/escapeXml.js'
import { file, newest, posts } from '#lib/utils/content.js'

export const prerender = true
export const trailingSlash = 'never'

const rfc822 = (/** @type {string | undefined} */ date) => new Date(date || 0).toUTCString()

export const GET = () =>
  file(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>${x(site.title)}</title>
  <link>${abs('/')}</link>
  <description>${x(site.description)}</description>
  <language>${site.language}</language>
  <lastBuildDate>${rfc822(newest())}</lastBuildDate>
  <atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml" />
${posts
  .map(
    ({ slug, metadata: m }) => `  <item>
    <title>${x(m.title)}</title>
    <link>${abs(`/blog/${slug}`)}</link>
    <guid isPermaLink="true">${abs(`/blog/${slug}`)}</guid>
    <description>${x(m.description)}</description>
    <pubDate>${rfc822(m.date)}</pubDate>
    <dc:creator>${x(m.author || site.author.name)}</dc:creator>
${(m.categories || []).map((category) => `    <category>${x(category)}</category>`).join('\n')}
  </item>`
  )
  .join('\n')}
</channel>
</rss>`,
    'application/rss+xml'
  )
