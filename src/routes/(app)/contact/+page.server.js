import { getAllPages } from '#lib/data/pages.js'

export const prerender = true

// The description of the page (its own, or the start of its text) for the meta description
export const load = () => ({
  description: getAllPages().pages.find(({ slug }) => slug === 'contact')?.metadata.description
})
