import { posts } from '#lib/data/posts.js'
import { pages as all } from '#lib/data/pages.js'
export { posts, categories, tags } from '#lib/data/posts.js'

// What the machine-readable files (sitemap and RSS) are made of.
// Server side only: it runs while the site is built and nothing here reaches the browser.

// Home first, the others stay sorted by title
export const pages = [...all].sort(
  (a, b) => Number(b.slug === 'index') - Number(a.slug === 'index')
)

/** Date of the newest post: the "last modified" of every list of posts */
export const newest = (list = posts) =>
  list
    .map((post) => post.metadata.updated || post.metadata.date)
    .sort()
    .at(-1)

/** A text file; the charset matters for Vietnamese */
export const file = (/** @type {string} */ body, type = 'text/plain') =>
  new Response(body.trim() + '\n', { headers: { 'Content-Type': `${type}; charset=utf-8` } })

/**
 * Escape XML special characters to prevent feed/sitemap corruption.
 *
 * @param {string | null | undefined} text
 * @returns {string}
 */
export function escapeXml(text) {
  if (!text) return ''
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
