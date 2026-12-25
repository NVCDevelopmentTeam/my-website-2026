/** The home page. Every link to it (logo, menu, breadcrumbs, footer) uses this one value. */
export const HOME_HREF = '/'

/**
 * Address of a content page from its slug; the home page (slug "index") lives at "/".
 * @param {string} slug
 */
export const pageHref = (slug) => (slug === 'index' || slug === '' ? HOME_HREF : `/${slug}`)

/**
 * True on weak phones (2 GB of memory or less) and on slow or metered connections (Data Saver,
 * 2G): the places that skip what is only nice to have there (page transitions, extra preloading).
 * Browsers that do not report these values are treated as capable.
 */
export function isLightMode() {
  /** @type {any} */
  const nav = navigator
  const connection = nav.connection
  return (
    connection?.saveData === true ||
    /(^|-)2g$/.test(connection?.effectiveType ?? '') ||
    (nav.deviceMemory ?? 8) <= 2
  )
}

/**
 * True when the browser is in full screen, including F11 (which is not the Fullscreen API).
 * `display-mode: fullscreen` covers the browsers that report it; the second test is the usual
 * fallback: in F11 the window is exactly as large as the screen (both in device-independent units,
 * so neither page zoom nor Windows display scaling changes the result), whereas a maximised
 * window is shorter than the screen by the height of the taskbar.
 */
export function isFullscreen() {
  return (
    matchMedia('(display-mode: fullscreen)').matches ||
    (outerWidth === screen.width && outerHeight === screen.height)
  )
}

/** Scroll behaviour for scrolling the page from code: smooth, unless reduced motion is requested. */
export const scrollBehavior = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
