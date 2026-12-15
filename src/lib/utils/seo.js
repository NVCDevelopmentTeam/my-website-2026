import { siteConfig } from '#lib/config.js'

/**
 * Default SEO configuration for the site
 */
export const defaultSeoConfig = {
  title: siteConfig.title,
  description: siteConfig.description,
  canonical: siteConfig.siteUrl,
  openGraph: {
    type: 'website',
    url: siteConfig.siteUrl,
    title: siteConfig.title,
    description: siteConfig.description,
    site_name: siteConfig.title,
    images: [
      {
        url: siteConfig.siteUrl + siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.title
      }
    ]
  },
  twitter: {
    cardType: 'summary_large_image',
    // `twitter:site` must be an X/Twitter @handle (no such account is configured), so it is
    // intentionally not set — a GitHub URL there is invalid and ignored.
    title: siteConfig.title,
    description: siteConfig.description,
    image: siteConfig.siteUrl + siteConfig.ogImage
  }
}

/**
 * Build SEO configuration for a specific page
 * @param {Object} params
 * @param {string} params.title
 * @param {string} [params.description]
 * @param {string} params.url
 * @param {string} [params.image]
 * @param {string} [params.type] - OpenGraph type: 'website' | 'article'
 * @param {{ publishedTime?: string, modifiedTime?: string, author?: string, section?: string, tags?: string[] } | null} [params.article] - Article metadata
 * @param {object[]} [params.schema] - extra JSON-LD nodes of the page (see schema.js)
 * @param {string} [params.markdown] - URL of the markdown version of the page (llms.txt convention)
 */
export function getSeoConfig({
  title,
  description,
  url,
  image,
  type = 'website',
  article = null,
  schema = [],
  markdown = ''
}) {
  var fullTitle = title + ' — ' + siteConfig.title
  var fullUrl = siteConfig.siteUrl + (url === '/' ? '' : url)
  var seoDescription = description || siteConfig.description
  var seoImage = image ? siteConfig.siteUrl + image : siteConfig.siteUrl + siteConfig.ogImage

  /** @type {Record<string, any>} */
  var ogData = {
    ...defaultSeoConfig.openGraph,
    type,
    title: fullTitle,
    description: seoDescription,
    url: fullUrl,
    // The default image is the 1200×630 social preview: tell the platforms, so they need not download it first
    images: [
      {
        url: seoImage,
        alt: title,
        ...(image ? {} : { width: 1200, height: 630, type: 'image/jpeg' })
      }
    ]
  }

  // Article properties, named the way the article:* tags are written
  if (type === 'article' && article) {
    ogData.article = {
      published_time: article.publishedTime,
      modified_time: article.modifiedTime,
      author: article.author ? [article.author] : [],
      section: article.section,
      tag: article.tags || []
    }
  }

  return {
    ...defaultSeoConfig,
    title: fullTitle,
    description: seoDescription,
    canonical: fullUrl,
    schema,
    markdown,
    openGraph: ogData,
    twitter: {
      ...defaultSeoConfig.twitter,
      title: fullTitle,
      description: seoDescription,
      image: seoImage
    }
  }
}

/**
 * Safely serialize JSON-LD schema for injection into HTML.
 * Escapes every `<` as the JSON escape `\u003c` (identical value once parsed). That
 * rules out `</script` (closing the element early) as well as `<!--` followed by
 * `<script` (the HTML "double escaped" state, where `</script>` no longer closes
 * the element and the rest of the page is swallowed).
 * @param {Object} schema
 * @returns {string|null}
 */
export function serializeSchema(schema) {
  if (!schema) return null
  return (
    '<script type="application/ld+json">' +
    JSON.stringify(schema).replace(/</g, '\\u003c') +
    '</script>'
  )
}
