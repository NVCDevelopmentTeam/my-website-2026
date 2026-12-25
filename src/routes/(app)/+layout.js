import { pages } from '#lib/data/pages.js'
import { posts, categories, tags, toCard } from '#lib/data/posts.js'

// Sent to the browser with every page: only what menus, footer, sidebar and home cards show
const allPages = pages.map(({ slug, filename, metadata: { title, menu } }) => ({
  slug,
  filename,
  metadata: { title, menu }
}))

export const load = () => ({
  allPages,
  navPages: allPages.filter((page) => page.metadata.menu === 'nav'),
  recentPosts: posts.slice(0, 5).map(toCard),
  allCategories: categories,
  allTags: tags
})
