import { error } from '@sveltejs/kit'
import { file, posts, postMarkdown } from '#lib/utils/content.js'

export const prerender = true
export const entries = () => posts.map(({ slug }) => ({ post: slug }))

export const GET = ({ params }) => {
  const post = posts.find(({ slug }) => slug === params.post)
  if (!post) error(404, 'Not found')
  return file(postMarkdown(post), 'text/markdown')
}
