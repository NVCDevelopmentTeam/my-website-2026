// What the machine-readable files (robots, sitemap, feeds, llms.txt, .md versions) are made of.
// Server side only: it runs while the site is built and nothing here reaches the browser.
import { siteConfig as site } from '#lib/config.js'
import { getFilteredPosts, getAllCategories, getAllTags } from '#lib/data/posts.js'
import { getAllPages } from '#lib/data/pages.js'
import { abs } from '#lib/utils/schema.js'

/** Markdown sources without their frontmatter, by file name */
const bodies = (/** @type {Record<string, string>} */ files) =>
  Object.fromEntries(
    Object.entries(files).map(([path, md]) => [
      /** @type {string} */ (path.split('/').pop()).replace('.md', ''),
      md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim()
    ])
  )
const postBodies = bodies(
  import.meta.glob('/src/lib/contents/posts/*.md', {
    query: '?raw',
    import: 'default',
    eager: true
  })
)
const pageBodies = bodies(
  import.meta.glob('/src/lib/contents/pages/*.md', {
    query: '?raw',
    import: 'default',
    eager: true
  })
)

export const posts = getFilteredPosts({ limit: -1 }).posts
// Home first, the others by title
export const pages = getAllPages({ limit: -1 }).pages.sort(
  (a, b) =>
    Number(b.slug === 'index') - Number(a.slug === 'index') ||
    a.metadata.title.localeCompare(b.metadata.title, 'vi')
)
export const categories = getAllCategories()
export const tags = getAllTags()

/** Date of the newest post: the "last modified" of every list of posts */
export const newest = (list = posts) =>
  list
    .map((post) => post.metadata.updated || post.metadata.date)
    .sort()
    .at(-1)

/** A text file; the charset matters for Vietnamese */
export const file = (/** @type {string} */ body, type = 'text/plain') =>
  new Response(body.trim() + '\n', { headers: { 'Content-Type': `${type}; charset=utf-8` } })

/** Lines of a document; `null` marks a line that does not apply, '' is a blank line */
const list = (/** @type {(string | null)[]} */ items) =>
  items.filter((line) => line !== null).join('\n')

/** The Markdown version of a post, as served at /blog/<slug>.md */
export const postMarkdown = (
  /** @type {(typeof posts)[number]} */ { slug, rawName, metadata: m }
) =>
  list([
    `# ${m.title}`,
    '',
    `> ${m.description}`,
    '',
    `- Tác giả: ${m.author || site.author.name}`,
    `- Ngày đăng: ${m.date?.slice(0, 10)}${m.updated ? ` (cập nhật ${m.updated.slice(0, 10)})` : ''}`,
    m.categories?.length ? `- Danh mục: ${m.categories.join(', ')}` : null,
    m.tags?.length ? `- Thẻ: ${m.tags.join(', ')}` : null,
    `- Địa chỉ: ${abs(`/blog/${slug}`)}`,
    '',
    postBodies[rawName]
  ])

/** The Markdown version of a page, as served at /<slug>.md (the home page is /index.md) */
export const pageMarkdown = (
  /** @type {(typeof pages)[number]} */ { slug, filename, metadata: m }
) =>
  list([
    `# ${m.title}`,
    '',
    `> ${m.description}`,
    '',
    `- Địa chỉ: ${abs(slug === 'index' ? '/' : `/${slug}`)}`,
    '',
    pageBodies[filename]
  ])
