import { error } from '@sveltejs/kit'
import { getFilteredPosts } from '#lib/data/posts.js'

const all = () => getFilteredPosts({ limit: -1 }).posts
const link = (/** @type {ReturnType<typeof all>[number] | undefined} */ p) =>
  p ? { slug: p.slug, title: p.metadata.title, date: p.metadata.date } : null
const shared = (/** @type {string[]} */ a, /** @type {string[]} */ b) =>
  a.filter((item) => b.includes(item)).length

export const entries = () => all().map((post) => ({ post: post.slug }))

/** @type {import('./$types').PageLoad} */
export async function load({ params }) {
  const posts = all()
  const index = posts.findIndex((p) => p.slug === params.post)
  if (index < 0) error(404, 'Không tìm thấy bài viết.')

  const { slug, rawName, metadata: own } = posts[index]
  const prevPost = link(posts[index - 1])
  const nextPost = link(posts[index + 1])
  // Related posts: a shared tag counts double; the previous and next post are linked already
  const related = posts
    .filter((p) => ![slug, prevPost?.slug, nextPost?.slug].includes(p.slug))
    .map((p) => ({
      p,
      score: 2 * shared(p.metadata.tags, own.tags) + shared(p.metadata.categories, own.categories)
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ p }) => /** @type {NonNullable<ReturnType<typeof link>>} */ (link(p)))
  const metadata = { ...own, prevPost, nextPost, related }

  // Vite needs a relative path and the file extension in a dynamic import
  const component = await import(`../../../../lib/contents/posts/${rawName}.md`)

  return {
    post: { slug, rawName, metadata },
    content: component.default,
    metadata,
    layout: { fullWidth: true }
  }
}
