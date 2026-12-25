import { error } from '@sveltejs/kit'
import { categories, getCards } from '#lib/data/posts.js'

export const entries = () => categories.map((c) => ({ category: c.metadata.slug }))

export function load({ params }) {
  const found = categories.find((c) => c.metadata.slug === params.category)
  if (!found) error(404, 'Không tìm thấy trang này.')
  const category = found.metadata
  return { category, posts: getCards('categories', category.title) }
}
