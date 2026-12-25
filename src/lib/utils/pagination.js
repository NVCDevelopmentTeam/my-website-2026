import { building } from '$app/env'
import { siteConfig } from '#lib/config.js'

/**
 * Number of the page of a list that an address asks for (/blog?page=2). While the site is built
 * only the first page exists, so the address is not read then.
 * @param {{ searchParams: { get(name: string): string | null } } | null} url
 * @returns {number}
 */
export function pageFromUrl(url) {
  const page = parseInt((building ? null : url?.searchParams.get('page')) || '1')
  return Number.isNaN(page) || page < 1 ? 1 : page
}

/** The part of a list that the address asks for, and what <Pagination> needs */
export function paginate(
  /** @type {any[]} */ all,
  /** @type {Parameters<typeof pageFromUrl>[0]} */ url,
  /** @type {string} */ baseUrl
) {
  const size = siteConfig.pagination.postsPerPage
  const totalPages = Math.max(Math.ceil(all.length / size), 1)
  const currentPage = Math.min(pageFromUrl(url), totalPages)

  return {
    posts: all.slice((currentPage - 1) * size, currentPage * size),
    pagination: {
      currentPage,
      totalPages,
      totalPosts: all.length,
      hasPrev: currentPage > 1,
      hasNext: currentPage < totalPages,
      baseUrl
    }
  }
}
