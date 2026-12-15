import { file, pageMarkdown, pages, postMarkdown, posts } from '#lib/utils/content.js'

export const prerender = true

/** The whole site as one Markdown document: pages first, then the posts, newest first */
export const GET = () =>
  file([...pages.map(pageMarkdown), ...posts.map(postMarkdown)].join('\n\n---\n\n'))
