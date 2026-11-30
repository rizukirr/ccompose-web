import {readdir, readFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const origin = 'http://localhost:3000'
const entities = {
  amp: '&', AMP: '&', quot: '"', QUOT: '"', apos: "'", lt: '<', LT: '<',
  gt: '>', GT: '>', nbsp: '\u00a0', colon: ':', sol: '/', bsol: '\\',
  num: '#', quest: '?', equals: '=', percnt: '%', plus: '+', comma: ',',
  period: '.', semi: ';', commat: '@', lowbar: '_', hyphen: '\u2010',
  lpar: '(', rpar: ')', ast: '*', excl: '!', dollar: '$', Hat: '^',
  grave: '`', lcub: '{', rcub: '}', lsqb: '[', rsqb: ']', vert: '|',
  Tab: '\t', NewLine: '\n'
}

export function decodeAttribute(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z][a-z\d]+)(?:;|(?=[^a-z\d=]|$))/gi, (entity, name) => {
    if (name[0] !== '#') {
      if (!(name in entities)) throw new Error(`Unsupported HTML entity ${entity}`)
      return entities[name]
    }
    const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1))
    return code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)
      ? '\ufffd' : String.fromCodePoint(code)
  })
}

export function localTarget(value, pageUrl, origin) {
  const target = new URL(value, pageUrl)
  if (target.origin !== origin || !['http:', 'https:'].includes(target.protocol)) return null
  return {pathname: decodeURIComponent(target.pathname), fragment: decodeURIComponent(target.hash.slice(1))}
}

async function filesUnder(directory, prefix = '') {
  const files = []
  for (const entry of await readdir(path.join(directory, prefix), {withFileTypes: true})) {
    const name = path.posix.join(prefix, entry.name)
    if (entry.isDirectory()) files.push(...await filesUnder(directory, name))
    else if (entry.isFile()) files.push(name)
  }
  return files
}

export async function checkSite(directory = 'build', basePath = '/', manifest) {
  if (!basePath.startsWith('/') || !basePath.endsWith('/') ||
      /[?#\\\s]/.test(basePath) || basePath.includes('//') ||
      basePath.split('/').some(part => part === '.' || part === '..') ||
      decodeURIComponent(basePath) !== basePath) {
    throw new Error('Base path must be an unescaped slash-delimited path without traversal')
  }
  const files = await filesUnder(directory)
  const targets = new Map(files.map(file => [basePath + file, file]))
  const documents = new Map()
  const errors = []
  for (const file of files.filter(file => file.endsWith('.html'))) {
    const route = basePath + (path.posix.basename(file) === 'index.html' ? file.slice(0, -10) : file)
    targets.set(route, file)
    const html = (await readFile(path.join(directory, file), 'utf8'))
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)\b([^>]*)>[\s\S]*?<\/\1\s*>/gi, '<$1$2></$1>')
    const ids = new Set()
    const links = []
    for (const tag of html.matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
      const name = tag[1].toLowerCase()
      const attributes = new Map()
      for (const attribute of tag[2].matchAll(/([^\s=<>/'"]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)) {
        try {
          attributes.set(attribute[1].toLowerCase(), decodeAttribute(attribute[2] ?? attribute[3] ?? attribute[4]))
        } catch (error) {
          errors.push(`${route}: ${error.message}`)
        }
      }
      if (attributes.has('id')) ids.add(attributes.get('id'))
      if (name === 'a' || (name === 'link' && attributes.get('rel')?.toLowerCase().split(/\s+/).includes('stylesheet'))) {
        if (attributes.has('href')) links.push(attributes.get('href'))
      }
      if ((name === 'script' || name === 'img') && attributes.has('src')) links.push(attributes.get('src'))
    }
    documents.set(file, {route, ids, links})
  }

  function check(value, pageRoute) {
    try {
      const target = localTarget(value, new URL(pageRoute, origin), origin)
      if (!target) return
      if (!target.pathname.startsWith(basePath) || target.pathname.includes('\\') ||
          target.pathname.split('/').some(part => part === '.' || part === '..')) {
        errors.push(`${pageRoute}: target escapes base path: ${value}`)
        return
      }
      const file = targets.get(target.pathname)
      if (!file) errors.push(`${pageRoute}: missing route or asset: ${value}`)
      else if (target.fragment && documents.has(file) && !documents.get(file).ids.has(target.fragment)) {
        errors.push(`${pageRoute}: missing fragment: ${value}`)
      }
    } catch (error) {
      errors.push(`${pageRoute}: invalid target ${value}: ${error.message}`)
    }
  }

  for (const {route, links} of documents.values()) {
    for (const link of links) check(link, route)
  }
  for (const route of ['/', ...manifest.pages.map(page => page.route)]) {
    const expected = basePath + route.replace(/^\//, '')
    const file = targets.get(expected)
    if (!file || !documents.has(file)) errors.push(`Missing required HTML route: ${expected}`)
  }
  return {errors, pages: documents.size, files: files.length}
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const manifest = JSON.parse(await readFile(new URL('../migration-manifest.json', import.meta.url), 'utf8'))
    const result = await checkSite(process.argv[2] || 'build', process.argv[3] || '/', manifest)
    for (const error of result.errors) console.error(error)
    console.log(`Checked ${result.pages} HTML pages and ${result.files} generated files: ${result.errors.length} failures`)
    if (result.errors.length) process.exitCode = 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
