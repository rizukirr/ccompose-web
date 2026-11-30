# ccompose website

Local Docusaurus documentation and a code-led homepage for [ccompose](https://github.com/rizukirr/ccompose). The imported wiki snapshot and content hashes are recorded in `migration-manifest.json`. See [NOTICE.md](NOTICE.md) for attribution and licensing limits.

## Local development

Use Node.js 20 or newer, as required by Docusaurus 3.10.2, and npm. The lockfile records the resolved dependencies.

```sh
npm ci
npm start
```

Open the development URL printed by Docusaurus, normally `http://localhost:3000/`. Changes reload locally.

## Tests and production preview

```sh
npm test
npm run build
npm run serve
```

`npm test` runs the standard Node tests, including migration integrity and exact equality between the homepage example and the first C block in Getting started. `npm run build` generates the complete static site in `build/` and rejects broken documentation links. `npm run serve` previews that output locally. Serving does not rebuild it.

The built-site checker supplied by Task 3 checks generated routes, local links, assets, and fragments after a build:

```sh
npm run check:site
```

Its default output directory is `build` and its default base path is `/`. For another output directory and base path, pass both explicitly:

```sh
node scripts/check-site.mjs build-subpath /ccompose-web/
```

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

These are build and local preview examples, not deployment instructions. No remote has been created and nothing has been published. GitHub Actions permissions and deployment configuration remain a separate user-approved step.
