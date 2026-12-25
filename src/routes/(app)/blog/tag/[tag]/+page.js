import { error } from '@sveltejs/kit'
import { tags, getCards } from '#lib/data/posts.js'

export const entries = () => tags.map((t) => ({ tag: t.slug }))

export function load({ params }) {
  const found = tags.find((t) => t.slug === params.tag)
  if (!found) error(404, 'Không tìm thấy trang này.')
  const tag = {
    ...found,
    title: found.name,
    description: `Có ${found.count} bài viết với thẻ "${found.name}"`
  }
  return { tag, posts: getCards('tags', tag.title) }
}
