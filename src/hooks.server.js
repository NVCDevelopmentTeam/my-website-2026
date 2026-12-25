// Runs only while the site is built (and in `pnpm dev`), never on Netlify
import { readFileSync } from 'node:fs'

const GLOBAL_STYLES_LINK =
  /<link href="[^"]*?(unocss-svelte-scoped-global\.[\w-]+\.css)" rel="stylesheet"\s*\/?>/

/** @type {import('@sveltejs/kit/hooks').Handle} */
export const handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        // The CMS loads GitHub's API and its own scripts: no policy for /admin
        .replace(/<meta http-equiv="content-security-policy"[^>]*>/, (csp) =>
          event.route.id === '/admin' ? '' : csp
        )
        // Put the global stylesheet into the page: one request less
        .replace(GLOBAL_STYLES_LINK, (link, file) => {
          try {
            return `<style>${readFileSync(`.svelte-kit/output/client/_app/immutable/assets/${file}`, 'utf8')}</style>`
          } catch {
            return link
          }
        })
  })
