import { slugify } from '#lib/utils/slugify.js'
import { readDocument } from '#lib/utils/document.js'

const modules = /** @type {Record<string, any>} */ (
  import.meta.glob('/src/lib/contents/pages/*.md', { query: '?data', eager: true })
)

/** Every page, by title */
export const pages = Object.entries(modules)
  .map(([path, mod]) => {
    const filename = path.split('/').pop()?.replace('.md', '') ?? ''
    const meta = readDocument(mod)
    const slug = slugify(meta.slug) || slugify(filename) || filename

    return {
      slug,
      filename,
      metadata: {
        title: String(meta.title ?? slug),
        description: String(meta.description || '...'),
        menu: meta.menu || ''
      },
      priority: meta.priority ?? 0.7
    }
  })
  .sort((a, b) => a.metadata.title.localeCompare(b.metadata.title, 'vi'))
