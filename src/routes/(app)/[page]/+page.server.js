import { getAllPages } from '#lib/data/pages.js'

export const prerender = true

// Build-time route entries used for static prerendering. No `load` here on purpose: a server load
// makes the browser fetch a __data.json file on every visit to the page; the page's own data
// (title, description, content) comes from +page.js
export function entries() {
  const { pages } = getAllPages()

  // Exclude 'index' because the root route handles the home page
  return pages.filter((page) => page.slug !== 'index').map((page) => ({ page: page.slug }))
}
