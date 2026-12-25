<!-- The only error page, also built as 404.html. No script or own styles: SvelteKit fetches this on every visit -->
<svelte:head>
  <title>Trang không tồn tại</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main id="main-content" tabindex="-1" class="error-page">
  <h1>404: Không tìm thấy trang</h1>
  <p><a href="/">Về trang chủ</a> hoặc <a href="/blog">xem blog</a></p>
</main>
