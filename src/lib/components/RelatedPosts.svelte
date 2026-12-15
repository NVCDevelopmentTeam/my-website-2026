<script>
  import { toDisplayDate } from '#lib/utils/date.js'

  /** @type {{ post: { metadata: { related?: { slug: string, title: string, date: string }[] } } }} */
  let { post } = $props()
  const related = $derived(post.metadata.related ?? [])
</script>

{#if related.length > 0}
  <div>
    <h2 class="m-0 text-sm text-gray-900 font-black tracking-widest uppercase dark:text-gray-100">
      Bài viết liên quan
    </h2>
    <ul class="mt-4 list-none p-0 space-y-3">
      {#each related as { slug, title, date } (slug)}
        <li>
          <a
            href={`/blog/${slug}`}
            class="text-lg text-sky-800 font-black leading-snug decoration-2 underline-offset-2 dark:text-sky-400 hover:text-sky-600 hover:underline dark:hover:text-sky-300"
          >
            {title}
          </a>
          <p class="m-0 text-sm text-gray-950 dark:text-gray-50">
            <time datetime={date}>{toDisplayDate(date)}</time>
          </p>
        </li>
      {/each}
    </ul>
  </div>
{/if}
