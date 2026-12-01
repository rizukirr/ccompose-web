import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile, readdir} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {codeHashes, convert, hash, migrate, rewrite} from '../scripts/migrate-wiki.mjs'
import sidebars from '../sidebars.js'
import example from '../src/examples/first-program.js'

const manifest = JSON.parse(await readFile(new URL('../migration-manifest.json', import.meta.url), 'utf8'))
const names = new Set(['Home', 'Text', 'Getting-Started'])
const expectedOrder = [
  'Home', 'Getting-Started', 'Building', 'Web', 'Lifecycle', 'Architecture',
  'Containers', 'Text', 'Images', 'Layout', 'Spacer-and-Divider', 'Progress',
  'Text-Input', 'Styling', 'Interaction', 'Floating', 'Scroll', 'Custom-Drawing',
  'Transitions', 'API-Reference', 'Raylib-Integration', 'Headless-Mode', 'Troubleshooting'
]

// Doc ids in sidebar order, including a category's own linked doc before its items.
const sidebarDocs = items => items.flatMap(item => typeof item === 'string' ? [item]
  : [...(item.link?.type === 'doc' ? [item.link.id] : []), ...sidebarDocs(item.items)])

test('every API reference page is in the sidebar exactly once and linked from the index', async () => {
  const pages = (await readdir(new URL('../docs/wiki/api/', import.meta.url)))
    .filter(name => name.endsWith('.md')).map(name => `api/${name.replace(/\.md$/, '')}`).sort()
  const listed = sidebarDocs(sidebars.docs).filter(id => id.startsWith('api/'))
  assert.equal(new Set(listed).size, listed.length)
  assert.deepEqual([...listed].sort(), pages)
  const index = await readFile(new URL('../docs/wiki/API-Reference.md', import.meta.url), 'utf8')
  for (const page of pages) assert.ok(index.includes(`(./${page}.md)`), page)
  for (const page of pages) {
    const text = await readFile(new URL(`../docs/wiki/${page}.md`, import.meta.url), 'utf8')
    assert.match(text, /^## Example\n\n```c\n/m, `${page} needs a C example`)
    assert.match(text, /^## Reference\n/m, `${page} needs a reference table`)
  }
})

test('homepage example exactly matches the first Getting started C block', async () => {
  const document = await readFile(new URL('../docs/wiki/Getting-Started.md', import.meta.url), 'utf8')
  const block = document.match(/^```c\n([\s\S]*?)^```/m)
  assert.ok(block, 'Getting started must contain a C example')
  assert.equal(example, block[1])
})

test('root package leaves generated JavaScript module classification automatic', async () => {
  const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.notEqual(packageJson.type, 'module')
})

test('converts local page links and preserves fragments', () => {
  for (const target of ['Text', 'Text.md', './Text', '/Text', 'wiki/Text', './wiki/Text.md']) {
    assert.equal(rewrite(`[text](${target}#fonts)`, names), '[text](./Text.md#fonts)')
  }
  assert.equal(convert('[start](Getting-Started) [home](Home#)', names),
    '[start](./Getting-Started.md) [home](./Home.md#)')
})

test('preserves external, fragment-only, and unknown targets', () => {
  for (const target of ['https://example.com/Text', 'http://example.com', '//example.com',
    'mailto:hello@example.com', '#fonts', 'unknown', 'image.png']) {
    const link = `[link](${target})`
    assert.equal(convert(link, names), link)
  }
})

test('does not rewrite fenced examples, including indented and longer fences', () => {
  const fenced = '```c\n// [text](Text#fonts)\n```\n'
  const indented = '  ````md\n[text](Text)\n  ````\n'
  const original = `[text](Text)\n${fenced}[home](Home)\n${indented}`
  assert.equal(convert(original, names), `[text](./Text.md)\n${fenced}[home](./Home.md)\n${indented}`)
  assert.deepEqual(codeHashes(convert(original, names)), codeHashes(original))
  assert.equal(codeHashes(original).length, 2)
})

test('manifest and sidebar cover every imported source page exactly once', async () => {
  const filenames = (await readdir(new URL('../docs/wiki/', import.meta.url), {withFileTypes: true}))
    .filter(entry => entry.isFile()).map(entry => entry.name).sort()
  const sourceFiles = manifest.pages.map(page => page.filename)
  assert.equal(sourceFiles.length, 23)
  assert.equal(new Set(sourceFiles).size, 23)
  assert.deepEqual(filenames, sourceFiles)
  assert.deepEqual(sourceFiles, expectedOrder.map(name => `${name}.md`).sort())
  assert.deepEqual(sidebarDocs(sidebars.docs).filter(id => !id.startsWith('api/')), expectedOrder)
  assert.deepEqual(sidebars.docs.slice(1).map(item => item.label), ['Getting started', 'Building UI', 'Reference'])
  assert.equal(manifest.sourceRepository, 'https://github.com/rizukirr/ccompose.wiki.git')
  assert.match(manifest.sourceCommit, /^[a-f\d]{40}$/)
  assert.match(manifest.attribution, /rizukirr/)
  assert.match(manifest.licenseNote, /not assumed/)
})

test('imported documents retain the recorded document and fenced-block hashes', async () => {
  for (const page of manifest.pages) {
    const imported = await readFile(new URL(`../docs/wiki/${page.filename}`, import.meta.url), 'utf8')
    assert.equal(page.route, `/docs/${page.filename.replace(/\.md$/, '')}/`)
    assert.match(page.originalHash, /^[a-f\d]{64}$/)
    assert.equal(hash(imported), page.importedHash, page.filename)
    assert.deepEqual(codeHashes(imported), page.codeHashes, page.filename)
  }
})

test('migration refuses an accidental overwrite', async () => {
  await assert.rejects(migrate(new URL('../', import.meta.url).pathname), /Migration already exists/)
  const result = spawnSync(process.execPath, ['scripts/migrate-wiki.mjs'], {encoding: 'utf8'})
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Usage:/)
})

test('URL configuration accepts origins and slash-delimited paths and rejects malformed inputs', () => {
  const load = (SITE_URL, BASE_URL) => spawnSync(process.execPath,
    ['--input-type=module', '-e', "await import('./docusaurus.config.js')"],
    {encoding: 'utf8', env: {...process.env, SITE_URL, BASE_URL}})
  assert.equal(load('https://example.com', '/ccompose-web/').status, 0)
  assert.equal(load('http://localhost:3000', '/').status, 0)
  for (const url of ['file:///tmp/site', 'invalid', 'https://example.com/path', 'https://a:b@example.com', 'https://example.com/?query']) {
    assert.notEqual(load(url, '/').status, 0, url)
  }
  for (const base of ['docs/', '/docs', '/a/../b/', '/a/./b/', '/%2e%2e/', '/a/?query/', '/a/#fragment/', '/a\\b/', '//example.com/', '/bad%/']) {
    assert.notEqual(load('https://example.com', base).status, 0, base)
  }
})
