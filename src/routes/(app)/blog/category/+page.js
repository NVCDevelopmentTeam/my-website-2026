import { categories } from '#lib/data/posts.js'

export function load() {
  const uniqueCategories = categories
    .map((c) => c.metadata)
    .sort((a, b) => a.title.localeCompare(b.title, 'vi'))
  return { uniqueCategories, totalCategories: uniqueCategories.length }
}
