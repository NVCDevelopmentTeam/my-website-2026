/**
 * Single Central Configuration File for the Entire Website
 * Edit this file to update any metadata, branding, analytics, CMS, social links,
 * navigation defaults, or backend settings across the whole site without touching component code.
 */
export const siteConfig = {
  // Site Identity & Metadata
  title: 'Góc thư giãn',
  shortTitle: 'Góc thư giãn',
  // The home page's <title> is "title — tagline"; the description (about 150 characters, what a search result
  // shows) says what the site is for
  tagline: 'Blog a11y, lập trình và cuộc sống',
  description:
    'Lan tỏa năng lượng tích cực mỗi ngày qua chia sẻ về lập trình, a11y và cuộc sống của Coding Nguyễn, một A11y Tester đi code dạo, test dạo.',
  // Browser toolbar colour, the PWA theme colour and its splash background (light / dark theme)
  themeColor: { light: '#075985', dark: '#0b1322' },
  backgroundColor: { light: '#eef3f8', dark: '#0b1322' },
  // Codes of Google Search Console and Bing Webmaster Tools ("HTML tag" method); a tag is written only when set
  verification: { google: '', bing: '' },
  siteDomain: 'codingnguyen.netlify.app',
  siteUrl: 'https://codingnguyen.netlify.app',
  ogImage: '/img/og-image.jpg', // 1200×630 social preview; images live in static/img (see netlify.toml)
  logoImage: '/img/pwa-512x512.png', // publisher logo of the structured data
  language: 'vi',
  locale: 'vi_VN',
  timezone: 'Asia/ha-noi',

  // Author details & Contact
  author: {
    name: 'Coding Nguyễn',
    email: 'contact@codingnguyen.dev',
    url: 'https://codingnguyen.netlify.app',
    jobTitle: 'Accessibility Tester', // structured data: who writes the site
    knowsAbout: ['Web accessibility', 'Lập trình web']
  },

  // Sveltia CMS & Git integration backend settings.
  // OAuth is provided by Netlify (Site configuration → Access & security → OAuth → GitHub),
  // so no token broker / base_url is needed. See routes/admin/+page.js.
  backend: {
    name: 'github',
    repo: 'NVCDevelopmentTeam/my-website-2026',
    branch: 'main'
  },

  // Geo metadata for SEO optimization
  geo: {
    region: 'VN-HN',
    placename: 'Ha Noi',
    position: '21.0285;105.8542',
    icbm: '21.0285, 105.8542'
  },

  // Blog routing and core layouts
  blog: {
    basePath: '/blog',
    postsPerPage: 10,
    recentPostsCount: 5
  },

  // UI/UX Theme customization styling
  theme: {
    primaryColor: '#0284c7',
    color: '#111827',
    background: '#ffffff',
    themeColorLight: '#ffffff',
    themeColorDark: '#030712'
  },

  // Pagination setups
  // Prefetch the previous/next post link on hover (read by PostNavigation.svelte)
  prefetch: {
    enabled: true
  },

  pagination: {
    postsPerPage: 10
  },

  // Social media profiles
  social: {
    facebook: '#',
    zalo: '#',
    github: 'https://github.com/NVCDevelopmentTeam',
    viber: '#'
  },

  // Backwards-compatibility alias getter method
  get url() {
    return this.siteUrl
  }
}
