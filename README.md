# INSAT Workspace

[![INSAT Workspace: courses, past exams, videos and shared drives](src/assets/img/og-image.png)](https://rayenmnif.github.io/insat-workspace/)

Shared drives, courses, past exams and videos for students of INSAT (Institut National des Sciences Appliquées et de Technologie, Tunis), sorted by program and subject.

**[Open the site](https://rayenmnif.github.io/insat-workspace/)** or **[suggest a drive](https://github.com/RayenMnif/insat-workspace/issues/new?template=add-drive.yml)**

This project builds on [MPI-Ressources-workspace](https://github.com/MedAminHaffouz/MPI-Ressources-workspace) by [MedAminHaffouz](https://github.com/MedAminHaffouz), the original MPI resource site. Nearly all the MPI drives, links and videos here were first collected there. See [Credits](#credits).

It is made by students and is not an official INSAT website.

## What's inside

| Program | Available now |
| --- | --- |
| MPI | Shared drives, 18 subjects with exercises and past exams, videos |
| GL | Year 2: shared drives, videos and the subject list |
| IIA, IMI | Year 2: shared drives |
| CBA, BIO2 | Shared drives |
| RT, CH | Pages are ready, files are still needed |

The site also has:

- **Search** across every program, subject, link, video and drive. It ignores accents and tolerates small typos. Press `/` or `Ctrl`/`Cmd` + `K` to open it.
- **Favorites**: star a drive to find it again on the homepage.
- **Study timer** with Pomodoro, countdown and free modes, plus focus stats. It keeps running if you reload or leave the page.
- **Grade calculator** for your weighted average, per semester and overall.
- **Light and dark themes.**

There are no accounts. Favorites, marks, timer stats and the theme stay in your browser.

## Contribute

You don't need to code to help:

- [Suggest a shared drive](https://github.com/RayenMnif/insat-workspace/issues/new?template=add-drive.yml)
- [Report a dead link or another problem](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml)

To change the site yourself, edit the files described below and open a pull request.

## Run it locally

You need Node.js 20 or newer. There are no packages to install.

```bash
npm test             # run the tests
npm run build        # generate dist/
npm run preview      # serve dist/ at http://localhost:8080 (needs Python 3)
npm run check-links  # look for dead external links (needs the network)
```

The build stops with a clear error if a data file is invalid, an internal link is broken, a video thumbnail is missing or a page's SEO metadata is wrong.

`check-links` lists dead links separately from sites that block automated checks, which you have to open by hand. It can't tell when a Drive or MEGA folder is private or empty.

## Edit the content

All content is JSON in `src/data/`. Search, page counts and the sitemap update on the next build.

| File | Contains |
| --- | --- |
| `drives.json` | MPI shared drives, by year, and the archive |
| `subjects.json` | MPI subjects and their links |
| `videos.json` | MPI videos and playlists |
| `links.json` | Other useful websites for MPI |
| `fields.json` | All programs, and the content of every program except MPI |
| `site.json` | Site name, homepage text, footer note, site URL and repository URL |

### Add drives or videos to a program

In `fields.json`, add them to the program's `libraries`, under the year:

```json
"libraries": {
  "2": {
    "drives": [{ "title": "GL2 2025", "url": "https://drive.google.com/..." }],
    "videos": [{ "title": "Playlist name", "url": "https://www.youtube.com/..." }]
  }
}
```

### Add subjects to a program

Add them to the program's `subjects`. The year is 1 for CBA and 2 to 5 for the engineering programs. `links` is optional.

```json
"subjects": [
  {
    "title": "Base de données",
    "year": 2,
    "semester": 1,
    "links": [{ "title": "TD 1", "url": "https://..." }]
  }
]
```

### Add MPI content

- **Subjects** need a `slug`, `title`, `category` (`mathematiques`, `informatique`, `physique` or `langues`), a one-sentence `summary` and `links`. `tags` are optional and searchable. Each subject gets a page at `subjects/<slug>.html`.
- **Videos** need a `title`, `subject`, `url` and `thumb`. The thumbnail is a WebP file, 480px wide, in `src/assets/img/videos/`. List subject slugs in the optional `subjects` array to show the video on those subject pages too.

Pages with no content yet show a short message and stay out of search engines until something is added.

## How it works

A small Node.js script turns the JSON files into static HTML. There is no framework, no npm dependency and no external font. The browser code is a few plain JavaScript modules, and the search index loads only when someone searches.

```text
src/
├── data/        Content (JSON)
├── templates/   Page layout, shared components, icons and pages
├── styles/      One stylesheet, mobile first
├── scripts/     Browser code; the *-core.js files hold the tested logic
└── assets/      Images and the Montserrat font
scripts/         Build, data validation, link and SEO checks
test/            Tests, using Node's built-in runner
design/          Full-size INSAT logo (not published)
dist/            Generated site (not committed)
```

The colors come from the INSAT logo: maroon `#830709`, navy `#263a48`, gold `#ad9261` and olive green. They are defined once, for both themes, at the top of `src/styles/main.css`.

Addresses from the original MPI site, such as `algo1.html` and `files.html`, redirect to the new pages so old bookmarks keep working.

## Deployment

Every push to `master` runs the tests, builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). A failed test or check stops the deployment.

<details>
<summary>Set it up on a fork or a new domain</summary>

1. In **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Set the site address, including the trailing slash. Either change `url` in `src/data/site.json`, or add a repository variable named `SITE_URL` in **Settings → Secrets and variables → Actions**, which takes priority.
3. Change `repoUrl` in `src/data/site.json` so the footer and issue links point to your repository.
4. Push to `master`, or start the workflow from the **Actions** tab.
5. To help search engines find the site, add it to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), then submit `sitemap.xml`. On a project page (`<user>.github.io/<repo>/`), crawlers don't read the site's own `robots.txt`, so submit the sitemap by hand.

</details>

## Credits

- **[MPI-Ressources-workspace](https://github.com/MedAminHaffouz/MPI-Ressources-workspace)** by [MedAminHaffouz](https://github.com/MedAminHaffouz): the original MPI site, and the source of nearly all the MPI drives, subject links and videos.
- **[Everyone who has contributed](https://github.com/RayenMnif/insat-workspace/graphs/contributors)** to this repository, and the students who share their drives, notes and exams.
- **[Montserrat](https://github.com/JulietaUla/Montserrat)**, the heading font, under the [SIL Open Font License](src/assets/fonts/OFL.txt).
- The INSAT name and logo belong to INSAT. Courses, exams and videos belong to their authors.
