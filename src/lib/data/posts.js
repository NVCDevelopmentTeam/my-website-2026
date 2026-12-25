import { siteConfig } from '#lib/config.js'
import { slugify } from '#lib/utils/slugify.js'
import { truncate } from '#lib/utils/truncate.js'
import { parseList } from '#lib/utils/parseList.js'
import { toISODate } from '#lib/utils/date.js'
import { readDocument } from '#lib/utils/document.js'

// `?data` bundles only the frontmatter and what is derived from the body, never the rendered post
const modules = /** @type {Record<string, any>} */ (
  import.meta.glob('/src/lib/contents/posts/*.md', { query: '?data', eager: true })
)

/** Published posts, newest first. Only the title has to be typed: everything else has a default */
export const posts = Object.entries(modules)
  .map(([path, mod]) => {
    const rawName = path.split('/').pop()?.replace('.md', '') ?? ''
    const meta = readDocument(mod)
    const slug = slugify(meta.slug) || slugify(rawName)
    const title = meta.title || rawName
    const date = toISODate(meta.date)
    const description = truncate(String(meta.description || title).trim(), 160)

    return {
      slug,
      rawName,
      metadata: {
        slug,
        title,
        date,
        description,
        author: meta.author || siteConfig.author.name,
        updated: meta.updated || date,
        categories: parseList(meta.categories, 'chưa phân loại'),
        tags: parseList(meta.tags, 'chưa phân loại'),
        preview: String(meta.preview || description).trim(),
        readingTime: Number(meta.readingTime) || 5,
        draft: String(meta.draft) === 'true',
        image: meta.image || null,
        toc: meta.toc,
        wordCount: meta.wordCount
      }
    }
  })
  .filter((post) => !post.metadata.draft)
  .sort((a, b) => Date.parse(b.metadata.date) - Date.parse(a.metadata.date))

/** How many posts use each value of a list field, most used first */
function count(/** @type {'categories' | 'tags'} */ field) {
  /** @type {Map<string, { title: string, slug: string, count: number }>} */
  const found = new Map()
  for (const title of posts.flatMap((post) => post.metadata[field])) {
    const slug = slugify(title)
    const item = found.get(slug) ?? { title, slug, count: 0 }
    found.set(slug, { ...item, count: item.count + 1 })
  }
  return [...found.values()].sort((a, b) => b.count - a.count)
}

export const categories = count('categories').map((item) => ({
  metadata: { ...item, description: `Category ${item.title} has ${item.count} posts` }
}))
export const tags = count('tags').map(({ title, slug, count }) => ({ name: title, slug, count }))

const CARD = [
  'slug',
  'title',
  'author',
  'date',
  'categories',
  'tags',
  'description',
  'preview',
  'readingTime',
  'image'
]

/** What a post card shows: the table of contents and the like stay out of list pages */
export const toCard = (/** @type {(typeof posts)[number]} */ { slug, metadata }) => ({
  slug,
  metadata: Object.fromEntries(Object.entries(metadata).filter(([key]) => CARD.includes(key)))
})

/** Cards of the posts that have this value in this field */
export const getCards = (
  /** @type {'categories' | 'tags' | undefined} */ field = undefined,
  value = ''
) =>
  posts
    .filter((p) => !field || p.metadata[field].some((v) => slugify(v) === slugify(value)))
    .map(toCard)
