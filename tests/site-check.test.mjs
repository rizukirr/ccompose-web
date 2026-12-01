import assert from 'node:assert/strict'
import {mkdtemp, mkdir, writeFile, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {test} from 'node:test'
import {checkSite, decodeAttribute, localTarget} from '../scripts/check-site.mjs'

const origin = 'http://localhost:3000'
const page = `${origin}/project/docs/start/`

test('URL resolution preserves fragments, ignores queries and excludes external protocols', () => {
  for (const value of ['https://example.org/page', '//example.org/page', 'mailto:a@example.org', 'data:text/plain,test', 'javascript:void(0)']) {
    assert.equal(localTarget(value, page, origin), null)
  }
  assert.deepEqual(localTarget('../next/?q=1#hello%20world', page, origin),
    {pathname: '/project/docs/next/', fragment: 'hello world'})
  assert.deepEqual(localTarget('?q=1&other=2', page, origin),
    {pathname: '/project/docs/start/', fragment: ''})
  assert.deepEqual(localTarget('#caf%C3%A9', page, origin),
    {pathname: '/project/docs/start/', fragment: 'café'})
  assert.equal(decodeAttribute('a&amp;b&#35;c&#x2f;d&quot;&apos;&lt;&gt;'), 'a&b#c/d"\'<>')
  assert.equal(decodeAttribute('a&amp;num;'), 'a&num;')
})

async function fixture(t, html, basePath = '/project/') {
  const directory = await mkdtemp(path.join(tmpdir(), 'ccompose-site-check-'))
  t.after(() => rm(directory, {recursive: true, force: true}))
  await mkdir(path.join(directory, 'docs/start'), {recursive: true})
  await mkdir(path.join(directory, 'assets'), {recursive: true})
  await writeFile(path.join(directory, 'index.html'), html)
  await writeFile(path.join(directory, 'docs/start/index.html'), '<h1 id="café & more">Start</h1><a href="?q=1">Query</a>')
  await writeFile(path.join(directory, 'assets/app.js'), '')
  await writeFile(path.join(directory, 'assets/site.css'), '')
  await writeFile(path.join(directory, 'assets/a&b.svg'), '')
  const manifest = {pages: [{route: '/docs/start/'}]}
  return checkSite(directory, basePath, manifest)
}

test('valid subpath fixture checks entities, assets, encoded IDs and relative URLs', async t => {
  const result = await fixture(t, `
    <a href="docs/start/?a=1&amp;b=2#caf%C3%A9%20%26%20more">Start</a>
    <a href="?query=yes">Home</a>
    <a href="https://example.org/missing">External</a>
    <link rel="stylesheet" href="assets/site.css">
    <script src="assets/app.js">const text = '<a href="/fake">'</script>
    <img src="assets/a&amp;b.svg">
  `)
  assert.deepEqual(result.errors, [])
  assert.equal(result.pages, 2)
})

for (const [name, html, expected] of [
  ['missing route', '<a href="missing/">Missing</a>', /missing route or asset/],
  ['missing asset', '<img src="assets/missing.svg">', /missing route or asset/],
  ['missing fragment', '<a href="docs/start/#missing">Missing</a>', /missing fragment/],
  ['base path escape', '<a href="/docs/start/">Outside</a>', /escapes base path/],
  ['encoded traversal', '<a href="assets/%2e%2e%2f%2e%2e%2fsecret">Outside</a>', /escapes base path/],
  ['malformed encoding', '<a href="docs/%zz/">Invalid</a>', /invalid target/]
]) {
  test(`rejects ${name}`, async t => {
    const {errors} = await fixture(t, html)
    assert.equal(errors.length, 1)
    assert.match(errors[0], expected)
  })
}

test('checks every manifest route and the homepage', async t => {
  const directory = await mkdtemp(path.join(tmpdir(), 'ccompose-site-check-'))
  t.after(() => rm(directory, {recursive: true, force: true}))
  const {errors} = await checkSite(directory, '/', {pages: [{route: '/docs/absent/'}]})
  assert.deepEqual(errors, ['Missing required HTML route: /', 'Missing required HTML route: /docs/absent/'])
})
