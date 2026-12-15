import { error } from '@sveltejs/kit'
import { file, pages, pageMarkdown } from '#lib/utils/content.js'

export const prerender = true
export const entries = () => pages.map(({ slug }) => ({ page: slug }))

export const GET = ({ params }) => {
  const page = pages.find(({ slug }) => slug === params.page)
  if (!page) error(404, 'Not found')
  return file(pageMarkdown(page), 'text/markdown')
}
