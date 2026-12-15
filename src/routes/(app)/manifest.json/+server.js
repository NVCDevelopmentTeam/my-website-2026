import { siteConfig as site } from '#lib/config.js'

export const prerender = true

const icon = (/** @type {string} */ name, size = 512, purpose = 'any') => ({
  src: `/img/${name}-${size}x${size}.png`,
  sizes: `${size}x${size}`,
  type: 'image/png',
  purpose
})

export const GET = () =>
  new Response(
    JSON.stringify({
      name: `${site.title} - ${site.author.name}`,
      short_name: site.shortTitle,
      description: site.description,
      lang: site.language,
      start_url: '/',
      scope: '/',
      display: 'standalone',
      orientation: 'portrait',
      background_color: site.backgroundColor.light,
      theme_color: site.themeColor.light,
      categories: ['education', 'lifestyle', 'blog'],
      icons: [icon('pwa', 192), icon('pwa'), icon('maskable', 512, 'maskable')]
    }),
    { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } }
  )
