# Architecture

INSAT Workspace is a static site. A Node.js script reads JSON, renders HTML with template functions and writes everything to `dist/`. There is no framework, no bundler and no npm package, on purpose: nothing needs updating for the site to keep working.

```mermaid
flowchart LR
  data["src/data<br>JSON content"] --> validate["Validate"]
  validate --> render["Render pages<br>and search index"]
  templates["src/templates<br>HTML functions"] --> render
  render --> dist["dist/<br>static site"]
  assets["src/scripts, styles, assets"] --> dist
  dist --> check["Check links<br>and SEO"]
  check --> vercel["Vercel"]
```

## Directories

```text
src/
├── data/        Content (JSON)
├── templates/   Layout, shared components, icons, and one module per kind of page
├── scripts/     Browser code
├── styles/      One stylesheet, mobile first
└── assets/      Images and the Montserrat font
scripts/
├── build.mjs        Generates dist/
├── preview.mjs      Serves dist/ locally
├── check-links.mjs  Looks for dead external links
└── lib/             Data validation, search index, link and SEO checks
test/            Tests, using Node's built-in runner
design/          Full-size INSAT logo (not published)
docs/            These guides and the README images (not published)
dist/            Generated site (not committed)
```

## The build

[`scripts/build.mjs`](../scripts/build.mjs) runs these steps, and stops at the first one that fails:

1. **Read and validate** the data files.
2. **Empty `dist/`,** then copy the assets, the stylesheet and the browser scripts. Files are copied as they are, without bundling or minifying.
3. **Write the search index** to `assets/search-index.json`.
4. **Render every page,** including redirects from the original MPI site's addresses.
5. **Write `sitemap.xml` and `robots.txt`.** Pages without content are left out and marked `noindex`.
6. **Check the result:** every internal link and anchor must resolve, and every page needs valid metadata.

Templates are plain functions that return strings. Text that comes from the data goes through `esc()`, in [`components.mjs`](../src/templates/components.mjs), so it cannot inject HTML.

## Browser code

Scripts are standard JavaScript modules. Logic lives in `*-core.js` files that never touch the page, so Node can test it directly.

| Feature | Page code | Tested logic |
| --- | --- | --- |
| Search | `search.js`, `search-ui.js`, `site.js` | `search-core.js` |
| Timer | `timer.js`, `timer-clock.js` | `timer-core.js` |
| Study character | `study-character.js` | The same file |
| Grade calculator | `average.js` | `average-core.js` |
| Favorites | `favorites.js` | `favorites-core.js` |
| Theme | `theme.js` | The same file |

The search index is downloaded only when someone searches.

When you add a script, add its name to the list in `copyAssets()` in `build.mjs`. If a page loads it, also list what it imports in `SCRIPT_IMPORTS` in [`layout.mjs`](../src/templates/layout.mjs). A test checks that second list.

### Data saved in the browser

There are no accounts, so everything personal stays in `localStorage`:

| Key | Holds |
| --- | --- |
| `insat-grades` | Marks, coefficients and the chosen program |
| `insat-favorite-drives` | Starred drives |
| `insat-timer-state` | The running or paused timer |
| `insat-study-stats` | Focus time per day |
| `insat-study-character*` | The character's look, window and visibility |
| `insat-color-theme` | Light or dark |

Students lose this data if a key or its format changes, so new code has to keep reading the old one. `migrateMpiScoreMarks()` in `average-core.js` is an example.

## Styles

The colors come from the INSAT logo: maroon `#830709`, navy `#263a48`, gold `#ad9261` and olive green. They are defined as custom properties for both themes, in [`main.css`](../src/styles/main.css). Use the properties rather than the values.

## URLs

Pages are files such as `drives.html`, served without the extension as `/drives`. `cleanUrl()` writes links in that form, and both Vercel and the local preview understand it.

Addresses from the original MPI site, such as `/algo1` and `/files`, still work. [`vercel.json`](../vercel.json) redirects them, and the build also writes small redirect pages for hosts that do not read that file.

## Continuous integration

[`ci.yml`](../.github/workflows/ci.yml) runs the tests and the build on Node.js 20, for every pull request and every push to `master`. Publishing is separate: see [Deployment](deployment.md).
