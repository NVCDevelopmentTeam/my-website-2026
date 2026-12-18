// vite.config.js
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { sveltekit } from '@sveltejs/kit/vite'
import adapter from '@sveltejs/adapter-static'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { mdsvex } from 'mdsvex'
import { defineConfig } from 'vite'
import UnoCSS from '@unocss/svelte-scoped/vite'
import mdsvexConfig, { prepareMarkdown } from './mdsvex.config.js'

/**
 * Strip the legacy Svelte announcer node if present in markup.
 * @type {import('svelte/compiler').PreprocessorGroup}
 */
const stripSvelteAnnouncer = {
  name: 'strip-svelte-announcer',
  markup: ({ content: code }) => {
    const updated = code.replace(/<div id="svelte-announcer"[\s\S]*?<\/div>/, '<!---->')
    return { code: updated }
  }
}

/**
 * UnoCSS svelte-scoped declares a `transformIndexHtml` hook that is a no-op under SvelteKit
 * and can emit warnings in newer SvelteKit versions. Remove that hook while keeping all
 * active styles and transforms intact.
 * @type {import('vite').PluginOption[]}
 */
const unoPlugins = [UnoCSS()].flat().map((plugin) => {
  if (
    plugin &&
    typeof plugin === 'object' &&
    'name' in plugin &&
    plugin.name === 'unocss:svelte-scoped:global-styles'
  ) {
    const copy = /** @type {any} */ ({ ...plugin })
    delete copy.transformIndexHtml
    return copy
  }
  return plugin
})

/**
 * Development helper: warm up the root SSR route once the dev server starts listening
 * so the first browser request does not pay initial cold-start overhead alone.
 * @type {import('vite').Plugin}
 */
const primeFirstRequest = {
  name: 'prime-first-ssr-request',
  apply: 'serve',
  configureServer(server) {
    server.httpServer?.once('listening', () => {
      const address = server.httpServer?.address()
      if (address && typeof address === 'object') {
        fetch(`http://localhost:${address.port}/`).catch(() => {
          // Ignore background warm-up errors; normal requests will still render
        })
      }
    })
  }
}

/** CSP hash of the inline theme script of src/app.html (recomputed on every build) */
const themeScript = `sha256-${createHash('sha256')
  .update(/<script>([\s\S]*?)<\/script>/.exec(readFileSync('src/app.html', 'utf8'))?.[1] ?? '')
  .digest('base64')}`

export default defineConfig({
  // Pre-bundle common dependencies upfront to avoid mid-session re-optimization reloads
  optimizeDeps: {
    include: ['@sveltia/cms']
  },

  server: {
    warmup: {
      clientFiles: ['./src/routes/**/*.svelte', './src/lib/**/*.{svelte,js,md}'],
      ssrFiles: ['./src/routes/**/+*.{js,svelte}', './src/lib/**/*.{svelte,js,md}']
    }
  },

  plugins: [
    primeFirstRequest,
    // mdsvex 1.0 is a Vite plugin and has to come before sveltekit()
    prepareMarkdown,
    mdsvex(mdsvexConfig),
    ...unoPlugins,

    sveltekit({
      preprocess: [stripSvelteAnnouncer, vitePreprocess()],
      compilerOptions: {
        // Enable Svelte 5 runes for project files while leaving third-party packages untouched
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes('node_modules') ? undefined : true
      },

      // Top-level SvelteKit options inside sveltekit() plugin config
      adapter: adapter({
        pages: 'build',
        assets: 'build',
        precompress: false,
        strict: true,
        fallback: '404.html'
      }),
      inlineStyleThreshold: 30720,
      // Content Security Policy of the public pages (a <meta> tag in each prerendered page, scripts by
      // hash). The site needs nothing from other origins, so nothing else is allowed; to use an
      // external service (a video, an ad script) add its origin to the matching directive.
      // Inline styles stay allowed (UnoCSS and SvelteKit write <style> elements). /admin is exempt, see hooks.server.js.
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['self'],
          'script-src': ['self', /** @type {`sha256-${string}`} */ (themeScript)],
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:'],
          'connect-src': ['self'],
          'form-action': ['self'],
          'base-uri': ['self'],
          'object-src': ['none'],
          'upgrade-insecure-requests': true
        }
      },
      prerender: {
        handleUnseenRoutes: 'ignore',
        // Netlify's Image CDN (/.netlify/images, see mdsvex.config.js) only exists once the site is on Netlify
        handleHttpError: ({ path, message }) => {
          if (!path.startsWith('/.netlify/')) throw new Error(message)
        },
        crawl: true,
        // Not linked from any page, so the crawler would not find them
        entries: [
          '*',
          '/manifest.json',
          '/robots.txt',
          '/sitemap.xml',
          '/rss.xml',
          '/llms.txt',
          '/llms-full.txt',
          '/.well-known/security.txt'
        ]
      },
      version: {
        pollInterval: 0
      }
    })
  ],

  build: {
    minify: true,
    cssMinify: true,
    cssCodeSplit: true,
    sourcemap: false,
    reportCompressedSize: false,
    // SvelteKit emits its own modulepreload tags, so skip Vite's duplicate helper
    modulePreload: false,
    target: ['es2022', 'chrome89', 'safari15', 'firefox89'],
    // Only the lazy chunks of the CMS (/admin, up to ~1.8 MB) are larger than 600 kB; the biggest file
    // of a public page is under 100 kB
    chunkSizeWarningLimit: 2000
  },

  // Client bundle only (the server build is just for prerendering). Every chunk is one more request on
  // a slow link, so the Svelte runtime becomes one file and code that several routes share another;
  // the routes themselves and /admin (Sveltia) stay separate and are loaded only where they are used.
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                { name: 'svelte', test: /node_modules[/\\]svelte[/\\]/, priority: 20 },
                { name: 'shared', test: /[/\\]src[/\\]lib[/\\]/, minShareCount: 2, priority: 10 }
              ]
            }
          }
        }
      }
    }
  }
})
