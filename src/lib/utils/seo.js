import { siteConfig } from '#lib/config.js'
import { siteConfig as site } from '#lib/config.js'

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
 */
export function getSeoConfig({
  title,
  description,
  url,
  image,
  type = 'website',
  article = null,
  schema = []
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

export const abs = (/** @type {string} */ path = '') => site.siteUrl + path
const id = (/** @type {string} */ path) => ({ '@id': abs(path) })

/** Entities every page points to by @id, so search engines and LLMs resolve one site, one author. */
const siteEntities = () => [
  {
    '@type': 'WebSite',
    '@id': abs('/#website'),
    url: abs('/'),
    name: site.title,
    description: site.description,
    inLanguage: site.language,
    publisher: id('/#person')
  },
  {
    '@type': 'Person',
    '@id': abs('/#person'),
    name: site.author.name,
    url: abs('/'),
    jobTitle: site.author.jobTitle,
    knowsAbout: site.author.knowsAbout,
    image: abs(site.logoImage),
    sameAs: Object.values(site.social).filter((url) => url.startsWith('http'))
  },
  {
    '@type': 'Blog',
    '@id': abs('/blog#blog'),
    url: abs('/blog'),
    name: site.title,
    inLanguage: site.language,
    publisher: id('/#person')
  }
]

/** Specific page types, found by path (all other pages are a plain WebPage) */
/** @type {Record<string, string>} */
const pageTypes = { '/about': 'AboutPage', '/contact': 'ContactPage', '/blog': 'CollectionPage' }

/** @param {string} url canonical URL of the page */
const pageType = (url) => {
  const path = new URL(url).pathname
  return (
    pageTypes[path] ||
    (path.startsWith('/blog/') && !/^\/blog\/[^/]+$/.test(path) ? 'CollectionPage' : 'WebPage')
  )
}

/**
 * The single JSON-LD document of a page: site entities + this page + whatever the page adds.
 * @param {{ url: string, title: string, description: string, schema?: object[] }} page
 */
export const pageGraph = ({ url, title, description, schema = [] }) => ({
  '@context': 'https://schema.org',
  '@graph': [
    ...siteEntities(),
    {
      '@type': pageType(url),
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: site.language,
      isPartOf: id('/#website')
    },
    ...schema
  ]
})

/** A blog post, as a node of the graph of its page */
export const blogPosting = (/** @type {Record<string, any>} */ post) => ({
  '@type': 'BlogPosting',
  '@id': `${abs(`/blog/${post.slug}`)}#article`,
  headline: post.title,
  description: post.description,
  image: abs(post.image || site.ogImage),
  datePublished: post.date,
  dateModified: post.updated || post.date,
  author: id('/#person'),
  publisher: id('/#person'),
  isPartOf: id('/blog#blog'),
  mainEntityOfPage: id(`/blog/${post.slug}#webpage`),
  inLanguage: site.language,
  keywords: post.tags?.join(', '),
  articleSection: post.categories?.[0] || 'Blog',
  wordCount: post.wordCount || 0,
  timeRequired: `PT${post.readingTime || 5}M`
})
