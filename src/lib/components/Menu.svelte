<script>
  import { page } from '$app/state'
  import { afterNavigate, preloadData } from '$app/navigation'
  import NavLink from './NavLink.svelte'
  import { isFullscreen, isLightMode } from '#lib/utils/device.js'
  import { HOME_HREF, pageHref } from '#lib/utils/url.js'

  /** @type {{ navPages?: { slug: string, metadata: { title: string } }[] }} */
  let { navPages = [] } = $props()

  // One list drives both the desktop bar and the mobile overlay. The logo in the header already
  // links to the home page, so "Trang chủ" must never be the first (or the last) item: it would sit
  // right next to the logo (or the breadcrumb that follows the header) and WAVE reports two
  // neighbouring links to the same URL as a "Redundant link". Blog comes first, Home second, the
  // other pages follow by title (navPages arrive sorted by title).
  const items = $derived.by(() => {
    const pages = navPages.map((p) => ({ href: pageHref(p.slug), title: p.metadata.title }))

    return [
      { href: '/blog', title: 'Blog' },
      ...pages.filter((item) => item.href === HOME_HREF),
      ...pages.filter((item) => item.href !== HOME_HREF)
    ]
  })

  let isMenuOpen = $state(false)
  /** @type {HTMLDivElement | undefined} */
  let overlay = $state()
  /** @type {HTMLButtonElement | undefined} */
  let openButton = $state()

  function openMenu() {
    isMenuOpen = true
    // The visitor is about to pick a page: load them all now (touch screens have no hover or
    // focus to do it earlier) so the tap that follows feels instant.
    if (!isLightMode()) for (const { href } of items) preloadData(href).catch(() => {})
  }

  /**
   * @param {boolean} [restoreFocus] Give focus back to the menu button. Not wanted when a link
   *   was chosen: the page is about to change and SvelteKit moves focus itself, so focusing the
   *   button first made screen readers read "Mở menu, button" before the new page.
   */
  function closeMenu(restoreFocus = true) {
    isMenuOpen = false
    if (restoreFocus) requestAnimationFrame(() => openButton?.focus())
  }

  // A chosen link keeps the overlay open until the new page has loaded: closing it at once handed
  // the screen reader back to the old page, which it then described (old title) before the new one.
  afterNavigate(({ shallow, type }) => {
    if (shallow && type === 'goto') return

    return isMenuOpen && closeMenu(false)
  })

  // ───────────────────────────────────────────────────────────────────────────────────────────
  // Bar or popup. From 1024 px (64em) the menu is a plain list in the header, as wide as the room
  // allows, and wraps onto more lines if it must; below that it is the popup button (the popup of
  // WordPress Twenty Twenty-Five / WordPress.org). An ordinary, not maximised window (about 1000 px)
  // therefore gets the popup. In full screen (F11) the list is shown from 640 px up whatever the
  // width: on a 1920 px screen with Windows scaling and page zoom the window can be narrower than
  // 1024 CSS px, and F11 is the moment a visitor expects the whole menu. The CSS does the showing
  // (layout.css, "Menu"); this only tells it, through a class on <html>, that F11 is on. Written
  // in em so that a larger browser text size moves the breakpoint as well.
  // ───────────────────────────────────────────────────────────────────────────────────────────
  let isWide = $state(false)

  $effect(() => {
    const wide = matchMedia('(min-width: 64em)')
    const update = () => {
      const full = isFullscreen()
      isWide = wide.matches || (full && innerWidth >= 640)
      document.documentElement.classList.toggle('fs', full)
    }

    update()
    wide.addEventListener('change', update)
    addEventListener('resize', update, { passive: true }) // F11 and window resizes both fire it

    return () => {
      wide.removeEventListener('change', update)
      removeEventListener('resize', update)
      document.documentElement.classList.remove('fs')
    }
  })

  // A class on <html> instead of a `:has()` selector in the CSS: `html:has(...)` makes the browser
  // check the whole page again whenever anything changes, the theme switch included
  $effect(() => {
    document.documentElement.classList.toggle('menu-open', isMenuOpen)
    return () => document.documentElement.classList.remove('menu-open')
  })

  // The popup is meaningless once the list is back in the bar: close it without moving focus
  $effect(() => {
    if (isWide && isMenuOpen) closeMenu(false)
  })

  /** Esc closes the overlay; Tab and Shift+Tab cycle inside it (it is modal). @param {KeyboardEvent} e */
  function onKeydown(e) {
    if (!isMenuOpen || !overlay) return
    if (e.key === 'Escape') return closeMenu()
    if (e.key !== 'Tab') return

    const focusable = /** @type {NodeListOf<HTMLElement>} */ (
      overlay.querySelectorAll('button, a[href]')
    )
    const [first, last] = [focusable[0], focusable[focusable.length - 1]]
    const edge = e.shiftKey ? first : last
    if (document.activeElement === edge) {
      e.preventDefault()
      ;(e.shiftKey ? last : first).focus()
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<nav class="flex flex-auto items-center justify-end" aria-label="Điều hướng chính">
  <!-- Menu bar (1024 px and wider, or full screen): a plain list that wraps when it needs the room -->
  <div data-menu="bar" class="flex-auto items-center justify-end">
    <ul
      class="m-0 max-w-full flex flex-wrap list-none items-center justify-end gap-x-3 gap-y-1 border border-gray-200 rounded-2xl bg-white px-4 py-2 shadow-md dark:border-gray-800 dark:bg-gray-950"
    >
      {#each items as { href, title } (href)}
        <li><NavLink {href}>{title}</NavLink></li>
      {/each}
    </ul>
  </div>

  <!-- Popup button + overlay: below 1024 px, except in full screen -->
  <div data-menu="popup">{@render popup()}</div>
</nav>

{#snippet popup()}
  <button
    bind:this={openButton}
    onclick={openMenu}
    aria-haspopup="dialog"
    class="min-h-[48px] min-w-[48px] flex cursor-pointer items-center justify-center border-0 bg-transparent p-3 text-gray-900 transition-opacity dark:text-gray-100 hover:opacity-70"
  >
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="4" y="7.5" width="16" height="1.5" fill="currentColor"></rect>

      <rect x="4" y="15" width="16" height="1.5" fill="currentColor"></rect>
    </svg>
    <span class="sr-only">Mở menu</span>
  </button>

  {#if isMenuOpen}
    <div
      bind:this={overlay}
      class="safe-top safe-bottom safe-x fixed inset-0 z-[100000] overflow-y-auto bg-white px-[var(--gutter)] text-gray-950 duration-150 animate-in fade-in dark:bg-gray-950 dark:text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabindex="-1"
    >
      <!-- The close button sits where the open button was, at the right of the top row -->
      <div class="min-h-[76px] flex items-center justify-end">
        <button
          onclick={() => closeMenu()}
          aria-label="Đóng menu"
          class="min-h-[48px] min-w-[48px] flex cursor-pointer items-center justify-center border-0 bg-transparent p-3 text-gray-950 transition-opacity dark:text-white hover:opacity-70"
        >
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            aria-hidden="true"
            focusable="false"
            fill="currentColor"
          >
            <path
              d="m13.06 12 6.47-6.47-1.06-1.06L12 10.94 5.53 4.47 4.47 5.53 10.94 12l-6.47 6.47 1.06 1.06L12 13.06l6.47 6.47 1.06-1.06L13.06 12Z"
            ></path>
          </svg>
        </button>
      </div>

      <!-- As in the WordPress menu: opening it moves focus to the first link (the close button is
             one Shift+Tab back), and the dialog is announced as "Menu" -->
      <ul
        {@attach (list) => list.querySelector('a')?.focus()}
        class="m-0 flex flex-col list-none items-start gap-[clamp(0.25rem,1.5vh,1rem)] p-0 pb-12 pt-[clamp(1.5rem,8vh,4rem)]"
      >
        {#each items as { href, title } (href)}
          <li>
            <NavLink
              {href}
              variant="list"
              onclick={() => href === page.url.pathname && closeMenu()}
            >
              {title}
            </NavLink>
          </li>
        {/each}
      </ul>
    </div>
  {/if}
{/snippet}
