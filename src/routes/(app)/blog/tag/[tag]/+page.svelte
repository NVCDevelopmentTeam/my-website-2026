<script>
  import { onMount } from 'svelte'
  import { page } from '$app/state'
  import { paginate } from '#lib/utils/pagination.js'
  import { siteConfig } from '#lib/config.js'
  import PostsList from '#lib/components/PostsList.svelte'
  import Pagination from '#lib/components/Pagination.svelte'
  import SEO from '#lib/components/SEO.svelte'
  import { getSeoConfig } from '#lib/utils/seo.js'

  let { data } = $props()

  // Reactive in Svelte 5 style - extract tag and posts
  let tag = $derived(data.tag) // Tag object: { name, slug, count, description, title }
  // The built HTML holds page 1; ?page= is read once the browser has taken over
  let ready = $state(false)
  onMount(() => {
    ready = true
  })
  const list = $derived(paginate(data.posts, ready ? page.url : null, `/blog/tag/${data.tag.slug}`))
  const posts = $derived(list.posts)

  const seoConfig = $derived(
    getSeoConfig({
      title: `Thẻ: ${tag?.title || 'Không xác định'}`,
      description:
        tag?.description ||
        `Các bài viết được gắn thẻ "${tag?.title || 'này'}" trên ${siteConfig.title}.`,
      url: `/blog/tag/${tag?.slug}`
    })
  )
</script>

<SEO {...seoConfig} />

<section class="px-4 py-12">
  <!-- Tag header with icon -->
  <div class="mb-8">
    <div class="mb-2 flex items-center gap-2">
      <svg
        class="h-5 w-5 text-purple-800 dark:text-purple-400"
        fill="currentColor"
        viewBox="0 0 20 20"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill-rule="evenodd"
          d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z"
          clip-rule="evenodd"
        />
      </svg>
      <h1 class="text-gray-950 font-black dark:text-gray-50">
        {tag?.title || 'Thẻ'}
      </h1>
    </div>

    <p class="text-sm text-gray-950 font-bold dark:text-gray-50">
      Thẻ {tag?.title} có {list.pagination.totalPosts || 0} bài viết.
    </p>
  </div>

  {#if posts?.length > 0}
    <!-- Post list -->
    <PostsList {posts} />

    <div class="mt-10">
      <Pagination pagination={list.pagination} />
    </div>
  {:else}
    <p class="mt-8 text-center text-gray-950 font-bold italic dark:text-gray-50">
      Chưa có bài viết nào dùng tag này.
    </p>
  {/if}
</section>
