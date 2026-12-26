# ccompose website

Docusaurus documentation and a code-led homepage for [ccompose](https://github.com/rizukirr/ccompose), published at https://rizukirr.github.io/ccompose-web/. The imported wiki snapshot and content hashes are recorded in `migration-manifest.json`. See [NOTICE.md](NOTICE.md) for attribution and licensing limits.

## Local development

Use Node.js 20.19 or newer and npm. The `overrides` in `package.json` pin patched versions of packages Docusaurus 3.10.2 depends on, and some of those need 20.19. The lockfile records the resolved dependencies.

```sh
npm ci
npm start
```

Open the development URL printed by Docusaurus, normally `http://localhost:3000/`. Changes reload locally.

## Tests and production preview

```sh
npm test
npm ci
npm run build
npm run check:site
npm run serve -- --host 127.0.0.1 --port 3000 --no-open
```

`npm test` runs the standard Node tests, including migration integrity and exact equality between the homepage example and the first C block in Getting started. `npm run build` generates the complete static site in `build/` and rejects broken documentation links. `npm run serve` previews that output locally. Serving does not rebuild it.

The built-site checker checks every generated HTML page, the complete migration manifest, local links, stylesheets, scripts, images, and fragment IDs after a build. It reports all failures and exits nonzero if any target is missing or escapes the selected base path:

```sh
npm run check:site
```

Its default output directory is `build` and its default base path is `/`. For another output directory and base path, pass both explicitly:

```sh
node scripts/check-site.mjs build-subpath /ccompose-web/
```

With the root production preview running, check page-specific responses in another terminal:

```sh
node --input-type=module <<'JS'
const pages = [
  ['/', 'Declarative UI, written in C | ccompose', 'Declarative UI'],
  ['/docs/Getting-Started/', 'Getting started | ccompose', 'CC_Init'],
  ['/docs/Text-Input/', 'Text input | ccompose', 'CC_TextInput'],
  ['/docs/API-Reference/', 'API reference | ccompose', 'CC_']
]
for (const [route, title, expected] of pages) {
  const response = await fetch(`http://127.0.0.1:3000${route}`)
  const html = await response.text()
  const actualTitle = html.match(/<title\b[^>]*>(.*?)<\/title>/)?.[1]
  if (response.status !== 200 || actualTitle !== title || !html.includes(expected)) {
    throw new Error(`${route}: expected HTTP 200, title ${title}, and ${expected}`)
  }
  console.log(`${route}: HTTP ${response.status}, title ${actualTitle}, found ${expected}`)
}
JS
```

For browser verification, inspect the production preview at viewport widths of 390px and 1440px. Check that `document.body.scrollWidth <= window.innerWidth`, open and close the mobile menu, follow a documentation link, switch themes, copy a C code block, and use Tab to confirm a visible keyboard focus indicator. These interaction checks require a browser and are not covered by the static checker.

Local verification used Firefox 161 headless with a standard-library Python Marionette client, without additional dependencies. All 25 generated HTML pages had body and document widths equal to actual 390px and 1440px viewports, including with overflow clipping disabled. Mobile menu opening, closing and documentation navigation, desktop navigation, switching from light to dark, a visible keyboard focus outline, and C-block clipboard equality against the source example passed. Firefox's headless minimum window width required a 780px window at 2x browser zoom to obtain an actual 390px viewport.

The checker decodes numeric character references and common named attribute entities. Unsupported named entities are reported as failures rather than silently rewritten. It is a generated-site checker, not a complete HTML5 parser.

## Site address and subpaths

`SITE_URL` is the HTTP or HTTPS origin, with no path, credentials, query, or fragment. `BASE_URL` is the site path with a leading and trailing slash. They default to `http://localhost:3000` and `/`. Set them when building to generate the correct links and metadata.

For a root-hosted site:

```sh
SITE_URL=https://example.com BASE_URL=/ npm run build
npm run check:site
```

For a GitHub Pages project subpath:

```sh
SITE_URL=https://rizukirr.github.io BASE_URL=/ccompose-web/ npm run build -- --out-dir build-subpath
node scripts/check-site.mjs build-subpath /ccompose-web/
SITE_URL=https://rizukirr.github.io BASE_URL=/ccompose-web/ npm run serve -- --dir build-subpath
```

## Deployment

The site is published at https://rizukirr.github.io/ccompose-web/. Every push to `main` runs `.github/workflows/deploy.yml`, which runs `npm test`, builds with `SITE_URL=https://rizukirr.github.io` and `BASE_URL=/ccompose-web/`, checks the output with `check-site.mjs`, and deploys it to GitHub Pages. A failing test or check stops the deploy. To redeploy without a new commit, run the workflow from the Actions tab.
