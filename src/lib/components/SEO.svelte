<script>
  import { siteConfig } from '#lib/config.js'
  import { pageGraph } from '#lib/utils/schema.js'
  import { serializeSchema } from '#lib/utils/seo.js'

  let {
    title,
    description,
    canonical,
    openGraph = {},
    twitter = {},
    schema = [],
    markdown = ''
  } = $props()

  const og = $derived(openGraph)
  const article = $derived(og.article)
  const image = $derived(
    og.images?.[0] ?? {
      url: `${siteConfig.siteUrl}${siteConfig.ogImage}`,
      width: 1200,
      height: 630,
      type: 'image/jpeg',
      alt: title
    }
  )

  /** Profiles of the author: `rel="me"` proves they are one and the same person (IndieWeb, Mastodon, search engines) */
  const profiles = Object.values(siteConfig.social).filter((url) => url.startsWith('http'))

  /** Every <meta> of the page: [attribute, name, value]; the ones without a value are not written */
  const metas = $derived(
    [
      ['name', 'description', description],
      ['name', 'theme-color', siteConfig.themeColor.light],
      ['name', 'google-site-verification', siteConfig.verification.google],
      ['name', 'msvalidate.01', siteConfig.verification.bing],
      ['name', 'keywords', article?.tag?.join(', ')],
      [
        'name',
        'robots',
        'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      ],
      ['property', 'og:type', og.type || 'website'],
      ['property', 'og:url', og.url || canonical],
      ['property', 'og:title', og.title || title],
      ['property', 'og:description', og.description || description],
      ['property', 'og:site_name', og.site_name],
      ['property', 'og:locale', siteConfig.locale],
      ['property', 'og:image', image.url],
      ['property', 'og:image:alt', image.alt],
      ['property', 'og:image:width', image.width],
      ['property', 'og:image:height', image.height],
      ['property', 'og:image:type', image.type],
      ['property', 'article:published_time', article?.published_time],
      ['property', 'article:modified_time', article?.modified_time],
      ['property', 'article:section', article?.section],
      ...(article?.author ?? []).map((/** @type {string} */ name) => [
        'property',
        'article:author',
        name
      ]),
      ...(article?.tag ?? []).map((/** @type {string} */ tag) => ['property', 'article:tag', tag]),
      ['name', 'twitter:card', twitter.card || 'summary_large_image'],
      ['name', 'twitter:site', twitter.site],
      ['name', 'twitter:title', twitter.title || title],
      ['name', 'twitter:description', twitter.description || description],
      ['name', 'twitter:image', twitter.image || image.url]
    ].filter(([, , value]) => value)
  )
</script>

<svelte:head>
  <title>{title}</title>
  <link rel="canonical" href={canonical} />
  <link rel="alternate" hreflang={siteConfig.language} href={canonical} />
  <link rel="alternate" hreflang="x-default" href={canonical} />
  {#if markdown}<link rel="alternate" type="text/markdown" href={markdown} />{/if}
  {#each profiles as url (url)}<link rel="me" href={url} />{/each}
  {#each metas as [attribute, name, value] (name + value)}
    <meta {...{ [attribute]: name }} content={value} />
  {/each}
  {#if siteConfig.geo}
    <meta name="geo.region" content={siteConfig.geo.region} />
    <meta name="geo.placename" content={siteConfig.geo.placename} />
    <meta name="geo.position" content={siteConfig.geo.position} />
    <meta name="ICBM" content={siteConfig.geo.icbm} />
  {/if}
  <!-- One JSON-LD document per page: site + author + this page (+ the article), linked by @id -->
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html serializeSchema(
    pageGraph({ url: canonical, title: og.title || title, description, schema })
  )}
</svelte:head>
