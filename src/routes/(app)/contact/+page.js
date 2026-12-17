import { loadMarkdownPage } from '#lib/utils/loadMarkdownPage.js'
import { error } from '@sveltejs/kit'

export async function load() {
  try {
    const page = await loadMarkdownPage('contact')
    return { ...page, metadata: { ...page.metadata, description: page.description } }
  } catch (err) {
    console.error('Error loading contact page content:', err)
    error(500, 'Không thể tải nội dung trang liên hệ.')
  }
}
