import { siteConfig as site } from '#lib/config.js'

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
