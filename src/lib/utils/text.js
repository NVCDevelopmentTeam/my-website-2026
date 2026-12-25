/**
 * Vietnamese-friendly slugify function (WordPress-style)
 * @param {string} text - The text to slugify
 * @returns {string} - The slugified text
 */
export function slugify(text) {
  if (!text) return ''

  return text
    .toString()
    .normalize('NFD') // split accented characters into their base characters and diacritical marks
    .replace(/[\u0300-\u036f]/g, '') // remove all the accents, which happen to be all in the \u03xx UNICODE block.
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // remove all non-alphanumeric, non-space, non-hyphen characters
    .replace(/[\s_]+/g, '-') // replace spaces and underscores with hyphens
    .replace(/-+/g, '-') // replace multiple hyphens with a single one
    .replace(/^-+|-+$/g, '') // remove hyphens from both ends
}

/**
 * Truncates text to a specified length without cutting in the middle of a word.
 * Prioritizes ending at a sentence terminator (., ?, !) if available near the end.
 *
 * @param {string} text - The text to truncate.
 * @param {number} length - The maximum length of the truncated text.
 * @param {string} [suffix='...'] - The suffix to append if truncated.
 * @returns {string} - The truncated text.
 */
export function truncate(text, length, suffix = '...') {
  if (!text || text.length <= length) {
    return text
  }

  // Initial cut
  let truncated = text.substring(0, length)

  // 1. Try to find a sentence terminator in the last 20% of the allowed length
  // This helps end the preview more naturally
  const searchBuffer = Math.floor(length * 0.2)
  const lastSentenceEnd = Math.max(
    truncated.lastIndexOf('.'),
    truncated.lastIndexOf('!'),
    truncated.lastIndexOf('?')
  )

  if (lastSentenceEnd > length - searchBuffer) {
    return truncated.substring(0, lastSentenceEnd + 1)
  }

  // 2. If no sentence end found, find the last whitespace
  const lastSpaceIndex = truncated.lastIndexOf(' ')

  if (lastSpaceIndex === -1) {
    return truncated + suffix
  }

  return truncated.slice(0, lastSpaceIndex).trim() + suffix
}

/**
 * Parse a value that may be a comma-separated string or an array into a
 * deduplicated, trimmed array of non-empty strings.
 *
 * @param {string | string[] | undefined | null} value
 * @param {string} [fallback] - Value to use when the result is empty.
 * @returns {string[]}
 */
export function parseList(value, fallback) {
  /** @type {string[]} */
  let items = []

  if (typeof value === 'string') {
    items = value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
  } else if (Array.isArray(value)) {
    items = value.filter(Boolean)
  }

  if (items.length === 0 && fallback) {
    items = [fallback]
  }

  return items
}

/**
 * Parse a date value into a valid ISO string.
 * Returns the current date as ISO string if the input is invalid.
 *
 * @param {string | Date | undefined | null} value
 * @returns {string} ISO 8601 date string
 */
export function toISODate(value) {
  try {
    const parsed = new Date(value ?? NaN)
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString()
    }
  } catch {
    // fall through to default
  }
  return new Date().toISOString()
}

/**
 * Vietnamese date text built by hand ("15 tháng 8, 2026" / "15 thg 8, 2026").
 *
 * This deliberately avoids `toLocaleDateString('vi-VN', …)`: the first call makes the browser
 * load its locale (ICU) data, which cost ~100 ms of main-thread time on a throttled phone
 * during hydration — the largest single script task on the home page. The output is the same
 * as `Intl` gives for `vi-VN`, and the day/month/year come from the same local-time parts.
 *
 * @param {string | Date | undefined | null} value
 * @param {'long' | 'short'} monthStyle `long` → "tháng 8", `short` → "thg 8"
 * @returns {string} Formatted date, or '' when the value is not a valid date
 */
function formatViDate(value, monthStyle) {
  const parsed = new Date(value ?? NaN)
  if (isNaN(parsed.getTime())) return ''
  const month = monthStyle === 'long' ? 'tháng' : 'thg'
  return `${parsed.getDate()} ${month} ${parsed.getMonth() + 1}, ${parsed.getFullYear()}`
}

/**
 * Format a date for lists and cards (e.g. "15 thg 8, 2026").
 *
 * @param {string | Date | undefined | null} value
 * @returns {string}
 */
export function toDisplayDate(value) {
  return formatViDate(value, 'short')
}

/**
 * Format a date for post headers (e.g. "15 tháng 8, 2026").
 *
 * @param {string | Date | undefined | null} value
 * @returns {string}
 */
export function toLongDisplayDate(value) {
  return formatViDate(value, 'long')
}

/**
 * Read a markdown document imported with `?data` (mdsvex 1.0: parsed, not rendered).
 *
 * `metadata` is the frontmatter; `plugin_data` is what the plugins of mdsvex.config.js found in
 * the body: `site.summary` (description / preview / reading time / word count) and `toc.headings`.
 * Frontmatter always wins; the generated values only fill what the author left empty.
 *
 * @param {{ metadata?: Record<string, any>, plugin_data?: Record<string, any> } | undefined} mod
 * @returns {Record<string, any>}
 */
export function readDocument(mod) {
  const meta = { ...(mod?.metadata ?? {}) }
  const summary = mod?.plugin_data?.site?.summary ?? {}
  const headings = /** @type {{ depth: number, id: string, text: string }[]} */ (
    mod?.plugin_data?.toc?.headings ?? []
  )

  if (typeof meta.description !== 'string' || meta.description.length < 10) {
    meta.description = summary.description ?? ''
  }
  if (typeof meta.preview !== 'string' || meta.preview.length < 10) {
    meta.preview = summary.preview ?? ''
  }
  if (!meta.readingTime) meta.readingTime = summary.readingTime
  meta.wordCount = summary.wordCount ?? 0
  meta.toc = headings.map(({ depth, id, text }) => ({ level: depth, id, title: text }))

  return meta
}
