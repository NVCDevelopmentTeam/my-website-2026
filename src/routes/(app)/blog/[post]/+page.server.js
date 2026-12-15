import { getPostBySlug, getFilteredPosts } from '#lib/data/posts.js'
import { error } from '@sveltejs/kit'

export const prerender = true

export async function entries() {
  const { posts } = getFilteredPosts({ limit: -1 })
  return posts.map((post) => ({ post: post.slug }))
}

export async function load({ params }) {
  const slugOrRaw = params.post

  try {
    // Get current post
    const entry = getPostBySlug(slugOrRaw)
    const { metadata, rawName, slug } = entry

    // Get all posts using getFilteredPosts (no filter = all posts)
    const { posts: allPosts } = getFilteredPosts({
      offset: 0,
      limit: 9999 // Get all posts
    })

    // Find current post index
    const currentIndex = allPosts.findIndex(
      (p) => p.slug === slug || p.slug === slugOrRaw || p.rawName === rawName
    )

    // Initialize navigation
    let prevPost = null
    let nextPost = null

    // Get previous post (newer - lower index)
    if (currentIndex > 0) {
      const prev = allPosts[currentIndex - 1]
      prevPost = {
        slug: prev.slug,
        title: prev.metadata?.title || prev.rawName,
        date: prev.metadata?.date
      }
    }

    // Get next post (older - higher index)
    if (currentIndex !== -1 && currentIndex < allPosts.length - 1) {
      const next = allPosts[currentIndex + 1]
      nextPost = {
        slug: next.slug,
        title: next.metadata?.title || next.rawName,
        date: next.metadata?.date
      }
    }

    // Related posts, by what they share with this one (a tag counts double). They are internal links:
    // more to read at the end of a post, and a path for crawlers from post to post. The previous and
    // next post are left out, they are linked right above. `allPosts` is newest first and the sort is
    // stable, so equal scores stay newest first.
    const shared = (/** @type {string[]} */ a = [], /** @type {string[]} */ b = []) =>
      a.filter((item) => b.includes(item)).length
    const related = allPosts
      .filter((p) => ![slug, prevPost?.slug, nextPost?.slug].includes(p.slug))
      .map((p) => ({
        p,
        score:
          2 * shared(p.metadata.tags, metadata.tags) +
          shared(p.metadata.categories, metadata.categories)
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ p }) => ({ slug: p.slug, title: p.metadata.title, date: p.metadata.date }))

    // Merge prevPost, nextPost and related into metadata
    return {
      post: {
        slug,
        rawName,
        metadata: {
          ...metadata,
          prevPost,
          nextPost,
          related
        }
      }
    }
  } catch (err) {
    if (!(err instanceof Error && err.message.includes('Invalid slug'))) {
      console.error('Error loading post:', err)
    }
    error(404, `Post not found: ${slugOrRaw}`)
  }
}
