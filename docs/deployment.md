# Deployment

The live site is <https://insat-workspace.vercel.app/>. Vercel builds and publishes every push to `master`.

GitHub Actions runs the tests separately, and its workflow has no deployment step. Make sure the checks pass on a pull request before merging it.

## Run your own copy

1. **Fork** this repository.
2. **Set the site's address** in `url`, in [`src/data/site.json`](../src/data/site.json). It must be absolute and end with `/`. It is used for canonical links, the sitemap and social previews.
3. **Set `repoUrl`** in the same file, so the footer and the forms point to your repository.
4. **Import the fork in Vercel.** The build command (`npm run build`) and output directory (`dist`) are read from [`vercel.json`](../vercel.json). The framework preset is Other.
5. **Deploy.** If Vercel gives you a different domain than expected, update the address and deploy again.
6. **Optional:** add the site to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), then submit `sitemap.xml`.

Instead of editing `url`, you can set a `SITE_URL` environment variable in **Project Settings → Environment Variables**. It takes priority over the file.

### On another host

`dist/` is plain files, so any static host can serve it. The host must:

- serve `/drives` from `drives.html`
- show `404.html` for missing pages

The redirects in `vercel.json` work only on Vercel.

## Hand the project over

A new maintainer needs:

- **the GitHub repository,** as a collaborator or by transferring it
- **the Vercel project,** or their own import of the repository
- **the search console accounts,** if the site is registered there

If the repository or the domain changes, update `repoUrl` and `url` in `site.json`. The links in the README, `CONTRIBUTING.md` and `package.json` have to be changed by hand.

Then, from time to time, run `npm run check-links` and replace what has died.
