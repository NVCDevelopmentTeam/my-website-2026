import { slugify } from '#lib/utils/text.js'
import { readDocument } from '#lib/utils/text.js'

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

/**
 * Dynamically load a compiled markdown page module by slug.
 * @param {string} [slug='index'] - Target page filename without the `.md` extension.
 */
export async function loadMarkdownPage(slug = 'index') {
  // Use a root-relative glob path so Vite reliably discovers all markdown pages
  const documents = import.meta.glob('/src/lib/contents/pages/*.md')

  // Normalize Windows/POSIX separators before matching the target markdown file
  const match = Object.entries(documents).find(([path]) =>
    path.replace(/\\/g, '/').endsWith(`/${slug}.md`)
  )

  if (!match) {
    throw new Error(`Page not found: ${slug}`)
  }

  const [, resolver] = match
  const mod =
    /** @type {{ default: any, metadata?: Record<string, any>, plugin_data?: Record<string, any> }} */ (
      await resolver()
    )

  // Guard against missing frontmatter so callers never read properties from undefined
  const metadata = mod?.metadata ?? {}

  return {
    content: mod?.default ?? null,
    metadata,
    // The author's description, or the one made from the start of the text (see readDocument): known
    // here in the browser too, so the pages need no server load (and no __data.json request) for it
    description: readDocument(mod).description
  }
}
