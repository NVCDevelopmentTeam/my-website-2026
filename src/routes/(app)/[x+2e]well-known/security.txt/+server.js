import { siteConfig as site } from '#lib/config.js'
import { abs } from '#lib/utils/schema.js'
import { file } from '#lib/utils/content.js'

export const prerender = true

// RFC 9116. "Expires" is a year from the build, so every deploy keeps the file valid.
export const GET = () =>
  file(`Contact: mailto:${site.author.email}
Expires: ${new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString()}
Preferred-Languages: vi, en
Canonical: ${abs('/.well-known/security.txt')}`)
