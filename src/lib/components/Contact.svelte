<script>
  let status = $state('')

  /** @param {SubmitEvent} event */
  const handleSubmit = async (event) => {
    event.preventDefault()
    // `currentTarget` is only available synchronously, before the first await
    const form = /** @type {HTMLFormElement} */ (event.currentTarget)
    status = 'Đang gửi...'

    try {
      // Netlify Forms: the fields and the form name, POSTed to any path of the site
      const body = new URLSearchParams(/** @type {any} */ (new FormData(form)))
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      })
      if (!response.ok) throw new Error(String(response.status))

      status = 'Gửi thành công! Cảm ơn bạn đã liên hệ.'
      form.reset()
    } catch {
      status = 'Không gửi được lời nhắn, vui lòng thử lại sau.'
    }
  }
</script>

<!-- Netlify Forms finds this form in the built HTML (data-netlify) and keeps the messages in the
     site's dashboard, with spam filtering; without JavaScript it is a normal POST. -->
<form
  name="contact"
  method="POST"
  data-netlify="true"
  {...{ 'netlify-honeypot': 'bot-field' }}
  onsubmit={handleSubmit}
  class="mx-auto max-w-lg w-full flex flex-col border border-gray-100 rounded-2xl bg-white p-6 shadow-xl transition-colors space-y-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8"
>
  <div class="space-y-2">
    <h2 class="text-2xl text-gray-950 font-bold dark:text-white">Gửi lời nhắn cho mình</h2>
    <p class="text-sm text-gray-950 font-bold dark:text-gray-50">
      Mình sẽ cố gắng phản hồi bạn sớm nhất có thể.
    </p>
  </div>

  <input type="hidden" name="form-name" value="contact" />

  <!-- Honeypot: hidden from real users, bots that fill every field give themselves away -->
  <div hidden>
    <label for="bot-field">Không điền ô này</label>
    <input id="bot-field" name="bot-field" tabindex="-1" autocomplete="off" />
  </div>

  <div class="space-y-2">
    <label for="name" class="text-sm text-gray-950 font-bold dark:text-gray-50">
      Họ và tên <span class="text-red-700 dark:text-red-400" aria-hidden="true">*</span>
    </label>
    <input
      class="w-full border border-gray-400 rounded-xl px-4 py-3 text-gray-950 transition-colors dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-800 dark:focus:ring-sky-400"
      type="text"
      id="name"
      name="name"
      placeholder="Nguyễn Văn A"
      required
    />
  </div>

  <div class="space-y-2">
    <label for="email" class="text-sm text-gray-950 font-bold dark:text-gray-50">
      Địa chỉ email <span class="text-red-700 dark:text-red-400" aria-hidden="true">*</span>
    </label>
    <input
      class="w-full border border-gray-400 rounded-xl px-4 py-3 text-gray-950 transition-colors dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-800 dark:focus:ring-sky-400"
      type="email"
      id="email"
      name="email"
      placeholder="email@vidu.com"
      required
    />
  </div>

  <div class="space-y-2">
    <label for="title" class="text-sm text-gray-950 font-bold dark:text-gray-50">
      Tiêu đề <span class="text-red-700 dark:text-red-400" aria-hidden="true">*</span>
    </label>
    <input
      class="w-full border border-gray-400 rounded-xl px-4 py-3 text-gray-950 transition-colors dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-800 dark:focus:ring-sky-400"
      type="text"
      id="title"
      name="title"
      placeholder="Bạn muốn bàn về chuyện gì?"
      required
    />
  </div>

  <div class="space-y-2">
    <label for="message" class="text-sm text-gray-950 font-bold dark:text-gray-50">
      Nội dung <span class="text-red-700 dark:text-red-400" aria-hidden="true">*</span>
    </label>
    <textarea
      class="w-full border border-gray-400 rounded-xl px-4 py-3 text-gray-950 transition-colors dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-800 dark:focus:ring-sky-400"
      id="message"
      name="message"
      placeholder="Nhập nội dung tin nhắn của bạn ở đây..."
      required
      rows="4"></textarea>
  </div>

  <button
    type="submit"
    class="w-full rounded-xl bg-sky-800 py-4 text-white font-bold shadow-lg transition-[background-color,transform] duration-200 active:scale-[0.98] dark:bg-sky-400 hover:bg-sky-900 dark:text-gray-950 focus:outline-none focus:ring-4 focus:ring-sky-500/50 dark:hover:bg-sky-300"
  >
    {status === 'Đang gửi...' ? 'Đang gửi tín hiệu...' : 'Gửi lời nhắn'}
  </button>

  {#if status}
    <div
      role="status"
      aria-live="polite"
      class="mt-6 rounded-xl p-4 text-center font-bold animate-fade-in {status.includes(
        'thành công'
      )
        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
        : 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-300'}"
    >
      {status}
    </div>
  {/if}
</form>
