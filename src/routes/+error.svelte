<script>
  import { page } from '$app/state'
</script>

<svelte:head>
  <title>Trang không tồn tại</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main
  id="main-content"
  tabindex="-1"
  class="grid min-h-screen place-content-center gap-4 p-6 text-center"
>
  <!-- page.error is empty when this file is prerendered as 404.html -->
  <h1 class="text-4xl font-black">{page.error ? page.status : 404}: Không tìm thấy trang</h1>
  <p>
    <a href="/" class="underline">Về trang chủ</a> hoặc
    <a href="/blog" class="underline">xem blog</a>
  </p>
</main>
