import {themes} from 'prism-react-renderer'

const url = process.env.SITE_URL || 'http://localhost:3000'
const baseUrl = process.env.BASE_URL || '/'
const site = new URL(url)
if (!/^https?:$/.test(site.protocol)) throw new Error('SITE_URL must use HTTP or HTTPS')
if (site.username || site.password || site.pathname !== '/' || site.search || site.hash) {
  throw new Error('SITE_URL must be an origin without credentials, path, query, or fragment')
}
const decodedBase = decodeURIComponent(baseUrl)
if (!baseUrl.startsWith('/') || !baseUrl.endsWith('/') ||
    /[?#\\\s]/.test(decodedBase) || decodedBase.includes('//') ||
    decodedBase.split('/').some(part => part === '.' || part === '..')) {
  throw new Error('BASE_URL must be a slash-delimited path without traversal')
}

export default {
  title: 'ccompose',
  tagline: 'Declarative UI, written in C.',
  url,
  baseUrl,
  trailingSlash: true,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',
  markdown: {
    format: 'md',
    hooks: {onBrokenMarkdownLinks: 'throw', onBrokenMarkdownImages: 'throw'}
  },
  presets: [['classic', {
    docs: {path: 'docs/wiki', sidebarPath: './sidebars.js'},
    blog: false,
    theme: {customCss: './src/css/custom.css'}
  }]],
  themeConfig: {
    colorMode: {respectPrefersColorScheme: true},
    navbar: {
      title: 'ccompose',
      items: [
        {to: '/docs/Getting-Started', label: 'Documentation', position: 'left'},
        {to: '/docs/API-Reference', label: 'API reference', position: 'left'},
        {href: 'https://github.com/rizukirr/ccompose', label: 'GitHub', position: 'right'}
      ]
    },
    prism: {
      theme: themes.github,
      darkTheme: themes.dracula,
      additionalLanguages: ['c', 'cmake', 'bash']
    }
  }
}
