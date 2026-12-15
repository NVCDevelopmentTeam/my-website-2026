<script>
  import { siteConfig } from '#lib/config.js'
  import { onMount } from 'svelte'

  let theme = $state('light')

  // Light is the default, dark only when the visitor chose it in this session (see app.html)
  onMount(() => {
    theme = sessionStorage.getItem('theme-preference') === 'dark' ? 'dark' : 'light'

    // Older versions kept the choice in localStorage for ever; forget it. Done here, after the page
    // is interactive, because the first use of localStorage can stall the page before it paints.
    try {
      localStorage.removeItem('theme-preference')
    } catch {
      // storage blocked: nothing to clean up
    }

    paintToolbar(theme)

    // Only apply if the current state doesn't match the desired theme
    const isDarkMode = document.documentElement.classList.contains('dark')
    if ((theme === 'dark' && !isDarkMode) || (theme === 'light' && isDarkMode)) {
      applyTheme(theme)
    }
  })

  /** The browser's toolbar takes the colour of the theme (the tag itself is written by SEO.svelte) */
  const paintToolbar = (/** @type {string} */ name) =>
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', siteConfig.themeColor[name === 'dark' ? 'dark' : 'light'])

  /** @param {string} newTheme */
  function applyTheme(newTheme) {
    const root = document.documentElement
    // Switch every colour at once instead of animating hundreds of elements (and the large page
    // card) through a transition: that made the toggle stutter, most visibly in full screen.
    root.classList.add('theme-switching')
    if (newTheme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove('theme-switching'))
    )

    try {
      sessionStorage.setItem('theme-preference', newTheme)
    } catch {
      // storage blocked (private mode, strict settings): the theme still changes for this page
    }
    paintToolbar(newTheme)
    theme = newTheme
  }

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    applyTheme(nextTheme)
  }
</script>

<!--
  A visible label next to the icon, as on WordPress / Hugo theme switchers. Its words are part of the
  accessible name ("Bật chế độ tối", WCAG 2.5.3), the name itself and aria-pressed are unchanged. It
  also puts real text between the logo link and the next link to the home page, which WAVE would
  otherwise report as a "Redundant link".
-->
<button
  onclick={toggleTheme}
  class="min-h-[48px] min-w-[48px] flex items-center justify-center gap-2 border border-gray-200 rounded-xl bg-gray-50 px-3 py-3 text-gray-950 shadow-sm transition-[background-color,color,border-color,box-shadow] duration-200 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-50 hover:text-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-800 dark:hover:text-sky-400 dark:focus:ring-sky-400"
  aria-label="Bật chế độ tối"
  aria-pressed={theme === 'dark'}
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill={theme === 'dark' ? 'currentColor' : 'none'}
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
  <span class="sr-only text-sm font-bold min-[22em]:not-sr-only">Chế độ tối</span>
</button>
