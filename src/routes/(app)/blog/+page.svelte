<script>
  import { siteConfig } from '#lib/config.js'
  import PostsList from '#lib/components/PostsList.svelte'
  import Pagination from '#lib/components/Pagination.svelte'
  import SEO from '#lib/components/SEO.svelte'
  import { getSeoConfig } from '#lib/utils/seo.js'

  // Get data from server
  let { data } = $props()

  // Always fallback to avoid SSR errors
  let posts = $derived(data?.posts ?? [])

  // SEO configuration
  const seoConfig = getSeoConfig({
    title: 'Blog',
    description: `Tất cả bài viết của ${siteConfig.title}, mới nhất trước: chia sẻ về lập trình, nghề nghiệp và cuộc sống.`,
    url: '/blog'
  })
</script>

<SEO {...seoConfig} />

<section class="px-4 py-12">
  <h1 class="mb-16 text-center font-black tracking-tight">
    <span class="text-sky-900 dark:text-sky-400"> Blog </span>
  </h1>

  {#if posts.length > 0}
    <!-- Post list -->
    <PostsList {posts} />

    <!-- Pagination - pass data.pagination from server -->
    <div class="mt-12">
      <Pagination pagination={data.pagination} />
    </div>
  {:else}
    <p class="text-center text-lg text-gray-950 font-bold italic dark:text-gray-50">
      Chưa có bài viết nào được đăng.
    </p>
  {/if}
</section>
