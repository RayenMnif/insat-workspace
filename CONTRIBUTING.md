# Contributing

Thank you for helping keep INSAT Workspace alive. One drive link from your year is already a real contribution, and most ways to help need no code.

- [Before you share a link](#before-you-share-a-link)
- [Share a drive or report a problem](#share-a-drive-or-report-a-problem)
- [Add links from your browser](#add-links-from-your-browser)
- [Work on the code](#work-on-the-code)
- [Open a pull request](#open-a-pull-request)

## Before you share a link

1. **Share only what you may redistribute.**
2. **Make the folder view-only:** "Anyone with the link" can **view**, not edit.
3. **Remove personal information,** such as ID cards, phone numbers and grades.
4. **Use an account you will keep** after you graduate. If the account goes, the files go with it.

Name what is inside each link, for example `Drive GL2 2025: cours, TD, examens`. Students search with these words, on the site and on Google.

If a link here exposes personal information, or shares your work without your permission, [report it](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml). Issues are public, so name the page and the link, but do not copy the personal information into the issue.

## Share a drive or report a problem

Both are short forms. You need a free GitHub account.

- [Share a drive](https://github.com/RayenMnif/insat-workspace/issues/new?template=add-drive.yml): paste the link and say which program and year it is for.
- [Report a problem](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml): a dead link, a missing subject, a mistake or a question.

## Add links from your browser

The content is in a few text files that you can edit on GitHub, with nothing to install.

1. Open the file for your program:
   - [`fields.json`](https://github.com/RayenMnif/insat-workspace/edit/master/src/data/fields.json) for every program except MPI
   - [`drives.json`](https://github.com/RayenMnif/insat-workspace/edit/master/src/data/drives.json) for MPI drives
2. If GitHub offers to fork the repository, accept. It makes your own copy to edit.
3. Add your link by copying the format of the ones already there. Put a comma between two items, but not after the last one.

   ```json
   { "title": "Drive GL2 2025: cours, TD, examens", "url": "https://drive.google.com/..." }
   ```

4. Click **Commit changes**, then follow the steps to open a pull request, which is a request to add your change to the site.

Automatic checks look for mistakes in the file, and a maintainer reviews the change. Once it is merged, the site updates by itself.

To add subjects, videos or coefficients, see [Editing the content](docs/content.md).

## Work on the code

For a big change, [open an issue](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml) first, so we can agree on it before you spend time on it.

### Set up

You need Git and [Node.js](https://nodejs.org/) 20 or newer. Fork the repository, then clone your fork:

```bash
git clone https://github.com/<your-username>/insat-workspace.git
cd insat-workspace
npm run build
npm run preview
```

The site is now at <http://localhost:8080>. There is no `npm install`, because the project has no packages. After each change, run `npm run build` again and reload the page; the preview can keep running.

### Commands

| Command | What it does |
| --- | --- |
| `npm run build` | Checks the content, generates `dist/`, then checks internal links and SEO metadata |
| `npm run preview` | Serves `dist/` at <http://localhost:8080>, with the same clean URLs as the live site |
| `npm test` | Runs the tests |
| `npm run check-links` | Looks for dead external links (needs the network) |

`check-links` lists dead links separately from sites that block automated checks, which you have to open by hand. It cannot tell when a Drive or MEGA folder is private or empty.

### Guidelines

- **Add no frameworks or npm packages.** This is what lets a future student pick the project up years from now and have it still work.
- **Put logic you can test in a `*-core.js` file,** separate from the code that touches the page, and add a test for it in `test/`.
- **Keep it accessible.** Everything should work with a keyboard, in both themes and on a phone, and respect reduced motion.
- **Do not break saved data.** Marks, favorites and timer stats live in students' browsers. If you rename a key or a subject, keep reading the old one.

[Architecture](docs/architecture.md) explains where everything is.

## Open a pull request

Before you open it:

- [ ] `npm test` passes
- [ ] `npm run build` finishes without an error
- [ ] You looked at the pages you changed, on a wide and a narrow screen
- [ ] New links follow [the rules above](#before-you-share-a-link)

Say what changed and why, and add a screenshot if it is visible. GitHub Actions runs the tests and the build on every pull request.

By contributing code, you agree to publish it under the [MIT License](LICENSE).
