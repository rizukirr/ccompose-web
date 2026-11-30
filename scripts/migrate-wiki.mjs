import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdir, readFile, readdir, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const destination = path.join(root, 'docs/wiki')
const manifestPath = path.join(root, 'migration-manifest.json')
export const fenced = /(^ {0,3}`{3,}[^\n]*\n[\s\S]*?^ {0,3}`{3,}[ \t]*(?:\n|$))/gm
export const hash = text => createHash('sha256').update(text).digest('hex')
export const codeHashes = text => [...text.matchAll(fenced)].map(match => hash(match[0]))
export const rewrite = (text, names) => text.replace(
  /(\]\()([^)\s]+)(\))/g,
  (whole, open, target, close) => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(target)) return whole
    const [page, fragment] = target.split('#')
    const name = page.replace(/^\.?\//, '').replace(/^wiki\//, '').replace(/\.md$/, '')
    return names.has(name) ? `${open}./${name}.md${fragment === undefined ? '' : `#${fragment}`}${close}` : whole
  }
)
export const convert = (text, names) => text.split(fenced)
  .map((part, index) => index % 2 ? part : rewrite(part, names)).join('')

async function sourceSnapshot(directory) {
  const sourceCommit = execFileSync('git', ['-C', directory, 'rev-parse', 'HEAD'], {encoding: 'utf8'}).trim()
  if (!/^[a-f\d]{40}$/.test(sourceCommit)) throw new Error('Expected a full source commit')
  const files = (await readdir(directory, {withFileTypes: true}))
    .filter(entry => entry.isFile() && !entry.name.startsWith('_') && /\.md$/i.test(entry.name))
    .map(entry => entry.name).sort()
  if (!files.length) throw new Error('No wiki Markdown pages found')
  const names = new Set(files.map(filename => filename.replace(/\.md$/i, '')))
  const documents = await Promise.all(files.map(async filename => {
    const original = await readFile(path.join(directory, filename), 'utf8')
    const imported = convert(original, names)
    return {
      imported,
      page: {
        filename,
        route: `/docs/${filename.replace(/\.md$/i, '')}/`,
        originalHash: hash(original),
        codeHashes: codeHashes(original),
        importedHash: hash(imported)
      }
    }
  }))
  return {sourceCommit, documents}
}

export async function migrate(directory, {overwrite = false, verifySource = false} = {}) {
  if (!verifySource && !overwrite && (existsSync(manifestPath) || existsSync(destination))) {
    throw new Error('Migration already exists. Use --overwrite explicitly to replace imported files')
  }
  const {sourceCommit, documents} = await sourceSnapshot(path.resolve(directory))
  if (verifySource) {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
    if (manifest.sourceCommit !== sourceCommit ||
        JSON.stringify(manifest.pages) !== JSON.stringify(documents.map(document => document.page))) {
      throw new Error('Source snapshot differs from the migration manifest')
    }
    for (const {page, imported} of documents) {
      if (await readFile(path.join(destination, page.filename), 'utf8') !== imported) {
        throw new Error(`Imported document differs from source conversion: ${page.filename}`)
      }
    }
    console.log(`Verified original document and fenced-block hashes for ${documents.length} pages at ${sourceCommit}`)
    return
  }
  const manifest = {
    sourceRepository: 'https://github.com/rizukirr/ccompose.wiki.git',
    sourceCommit,
    attribution: 'Documentation from the ccompose wiki by rizukirr and its contributors.',
    licenseNote: 'No separate wiki license was supplied in the source snapshot. The library license is not assumed to license the wiki.',
    pages: documents.map(document => document.page)
  }
  await mkdir(destination, {recursive: true})
  for (const {page, imported} of documents) {
    await writeFile(path.join(destination, page.filename), imported, {flag: overwrite ? 'w' : 'wx'})
  }
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, {flag: overwrite ? 'w' : 'wx'})
  console.log(`Imported ${documents.length} pages from ${sourceCommit}`)
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const [directory, ...flags] = process.argv.slice(2)
  if (!directory || flags.some(flag => !['--overwrite', '--verify-source'].includes(flag))) {
    console.error('Usage: node scripts/migrate-wiki.mjs <wiki-directory> [--overwrite | --verify-source]')
    process.exitCode = 1
  } else {
    try {
      await migrate(directory, {overwrite: flags.includes('--overwrite'), verifySource: flags.includes('--verify-source')})
    } catch (error) {
      console.error(error.message)
      process.exitCode = 1
    }
  }
}
