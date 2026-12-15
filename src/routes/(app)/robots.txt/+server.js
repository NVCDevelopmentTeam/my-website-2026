import { abs } from '#lib/utils/schema.js'
import { file } from '#lib/utils/content.js'

export const prerender = true

// Everyone is welcome, AI crawlers and AI assistants included (they are named so that tools which
// look for them find them). One group for all: a bot that has a group of its own ignores the "*" one.
// The Disallow lines come first because simple parsers use the first rule that matches.
const bots = [
  '*',
  'Googlebot',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Meta-ExternalAgent',
  'DuckAssistBot'
]

export const GET = () =>
  file(`${bots.map((bot) => `User-agent: ${bot}`).join('\n')}
Disallow: /admin
Disallow: /api/
Allow: /

# The site for language models: /llms.txt (index) and /llms-full.txt (everything), every page also at <address>.md
Sitemap: ${abs('/sitemap.xml')}`)
