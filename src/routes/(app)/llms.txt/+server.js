import { siteConfig as site } from '#lib/config.js'
import { abs } from '#lib/utils/schema.js'
import { file, pages, posts } from '#lib/utils/content.js'

export const prerender = true

// https://llmstxt.org: a title, a summary, then lists of links to the Markdown version of each page
const link = (
  /** @type {string} */ title,
  /** @type {string} */ path,
  /** @type {string} */ note = ''
) => `- [${title}](${abs(path)})${note ? `: ${note}` : ''}`

export const GET = () =>
  file(`# ${site.title}

> ${site.description}

Blog tiếng Việt của ${site.author.name} (${site.author.jobTitle}). Mỗi trang có bản Markdown: thêm \`.md\` vào địa chỉ trang. Toàn bộ nội dung gộp trong một tệp ở /llms-full.txt.

## Trang

${pages.map(({ slug, metadata: m }) => link(m.title, slug === 'index' ? '/index.md' : `/${slug}.md`, m.description)).join('\n')}

## Bài viết

${posts.map(({ slug, metadata: m }) => link(m.title, `/blog/${slug}.md`, `${m.description} (${m.date?.slice(0, 10)})`)).join('\n')}

## Optional

${link('Toàn bộ nội dung (Markdown)', '/llms-full.txt')}
${link('Nguồn cấp RSS', '/rss.xml')}
${link('Sơ đồ trang', '/sitemap.xml')}`)
