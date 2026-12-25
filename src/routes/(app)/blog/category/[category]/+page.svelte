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

  // Reactive in Svelte 5 style - extract category and posts
  let category = $derived(data.category) // Tag object: { name, slug, count, description, title }
  // The built HTML holds page 1; ?page= is read once the browser has taken over
  let ready = $state(false)
  onMount(() => {
    ready = true
  })
  const list = $derived(
    paginate(data.posts, ready ? page.url : null, `/blog/category/${data.category.slug}`)
  )
  const posts = $derived(list.posts)

  const seoConfig = $derived(
    getSeoConfig({
      title: `Danh mục: ${category?.title || 'Không xác định'}`,
      description:
        category?.description ||
        `Các bài viết thuộc danh mục "${category?.title || 'này'}" trên ${siteConfig.title}.`,
      url: `/blog/category/${category?.slug}`
    })
  )
</script>

<SEO {...seoConfig} />

<section class="px-4 py-12">
  <h1 class="text-gray-950 font-black dark:text-gray-50">
    {category?.title || 'Danh mục'}
  </h1>

  <p class="mt-2 text-gray-950 font-bold dark:text-gray-50">
    Danh mục {category?.title} có {list.pagination.totalPosts || 0} bài viết.
  </p>

  {#if posts.length > 0}
    <PostsList {posts} />

    <div class="mt-12">
      <Pagination pagination={list.pagination} />
    </div>
  {:else}
    <p class="mt-8 text-center text-gray-950 font-bold italic dark:text-gray-50">
      Chưa có posts nào trong danh mục này.
    </p>
  {/if}
</section>
