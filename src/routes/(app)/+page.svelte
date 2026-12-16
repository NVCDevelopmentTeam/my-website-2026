<script>
  import PageContent from '#lib/components/PageContent.svelte'
  import PostsList from '#lib/components/PostsList.svelte'
  import SEO from '#lib/components/SEO.svelte'
  import { siteConfig } from '#lib/config.js'

  let { data } = $props()

  // Logic: Just use posts from data. Home posts are fetched at build time (static)
  const latestPosts = $derived(data?.latestPosts || [])

  // SEO Config
  // <title> is "Trang chủ — Tên site", like every other page ("Giới thiệu — Tên site"): a screen reader
  // reads the title first, and without the words "Trang chủ" the home page cannot be told apart from
  // the site's other pages. Social cards and the JSON-LD keep the longer "Tên site — khẩu hiệu".
  const pageTitle = `Trang chủ — ${siteConfig.title}`
  const seoTitle = $derived(`${siteConfig.title} — ${siteConfig.tagline}`)
  const seoDescription = $derived(data.metadata?.description || siteConfig.description)
</script>

<SEO
  title={pageTitle}
  description={seoDescription}
  canonical={siteConfig.siteUrl}
  openGraph={{
    type: 'website',
    title: seoTitle,
    description: seoDescription,
    site_name: siteConfig.title
  }}
  twitter={{ title: seoTitle }}
/>

<div class="space-y-16">
  <!-- Personal Intro Section (Hero) - Clean & Focused -->
  <section class="border-b border-gray-100 py-12 dark:border-gray-800">
    <div class="max-w-none">
      <PageContent {data} seo={false} />
    </div>
  </section>

  <!-- Latest Section - Simple List -->
  {#if latestPosts.length > 0}
    <section class="space-y-12">
      <div class="flex items-center gap-4">
        <h2 class="text-sm text-gray-950 font-black tracking-[0.3em] dark:text-gray-50">
          bài viết mới
        </h2>
        <div class="h-px flex-grow bg-gray-100 dark:bg-gray-800"></div>
      </div>
      <PostsList posts={latestPosts} headingLevel={3} />

      <div class="pt-8">
        <a
          href="/blog"
          class="inline-flex rounded-full bg-gray-950 px-8 py-4 text-sm text-white font-black shadow-xl transition-transform hover:scale-105 dark:bg-white dark:text-gray-950"
        >
          Xem tất cả bài viết
        </a>
      </div>
    </section>
  {/if}
</div>
