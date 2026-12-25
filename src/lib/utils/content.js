// What the machine-readable files (sitemap and RSS) are made of.
// Server side only: it runs while the site is built and nothing here reaches the browser.
import { getFilteredPosts, getAllCategories, getAllTags } from '#lib/data/posts.js'
import { getAllPages } from '#lib/data/pages.js'

export const posts = getFilteredPosts({ limit: -1 }).posts
// Home first, the others by title
export const pages = getAllPages({ limit: -1 }).pages.sort(
  (a, b) =>
    Number(b.slug === 'index') - Number(a.slug === 'index') ||
    a.metadata.title.localeCompare(b.metadata.title, 'vi')
)
export const categories = getAllCategories()
export const tags = getAllTags()

/** Date of the newest post: the "last modified" of every list of posts */
export const newest = (list = posts) =>
  list
    .map((post) => post.metadata.updated || post.metadata.date)
    .sort()
    .at(-1)

/** A text file; the charset matters for Vietnamese */
export const file = (/** @type {string} */ body, type = 'text/plain') =>
  new Response(body.trim() + '\n', { headers: { 'Content-Type': `${type}; charset=utf-8` } })
