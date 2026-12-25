import { error } from '@sveltejs/kit'
import { getCards } from '#lib/data/cards.js'
import { getAllCategories } from '#lib/data/posts.js'

export const entries = () => getAllCategories().map((c) => ({ category: c.metadata.slug }))

export function load({ params }) {
  const found = getAllCategories().find((c) => c.metadata.slug === params.category)
  if (!found) error(404, 'Không tìm thấy trang này.')
  const category = found.metadata
  return { category, posts: getCards({ category: category.title }) }
}
