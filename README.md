# INSAT Workspace

[![INSAT Workspace: courses, past exams, videos and shared drives](src/assets/img/og-image.png)](https://insat-workspace.vercel.app/)

Every year, INSAT students collect courses, exercises and past exams, and every year most of it gets lost in old group chats. This site keeps it in one place, sorted by program and subject, for the students who come next.

You will find **cours, TD, TP, DS, examens and corrigés** for MPI, CBA, GL, IIA, IMI and BIO: Google Drive and MEGA folders, video playlists, and a page for each MPI subject, such as [Algèbre 2](https://insat-workspace.vercel.app/subjects/algebre2).

It is free, has no accounts, and is made by students of INSAT (Institut National des Sciences Appliquées et de Technologie, Tunis). It is not an official INSAT website.

**[Open the site](https://insat-workspace.vercel.app/)** · **[Share a drive](https://github.com/RayenMnif/insat-workspace/issues/new?template=add-drive.yml)** · **[Report a problem](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml)**

## Where we need your help

One drive link from your year is already a real contribution.

| Program | Available now | Missing |
| --- | --- | --- |
| [MPI](https://insat-workspace.vercel.app/mpi) | Drives, videos, 18 subjects with cours, TD and past exams | Drives from new cohorts |
| [CBA](https://insat-workspace.vercel.app/fields/cba) | Drives, subject list | Files for each subject, videos |
| [GL](https://insat-workspace.vercel.app/fields/gl) | Year 2: drives, videos, subject list | Files for each subject, years 3 to 5 |
| [IIA](https://insat-workspace.vercel.app/fields/iia) | Years 2 to 4: drives, subject lists | Files for each subject, videos, year 5 |
| [IMI](https://insat-workspace.vercel.app/fields/imi) | Year 2: drives, subject list | Files for each subject, videos, years 3 to 5 |
| [BIO](https://insat-workspace.vercel.app/fields/bio) | Year 2: drives, subject list | Files for each subject, videos, years 3 to 5 |
| [RT](https://insat-workspace.vercel.app/fields/rt) | Nothing yet | Everything |
| [CH](https://insat-workspace.vercel.app/fields/ch) | Nothing yet | Everything |

## How to contribute

Pick the way that suits you. You need a free GitHub account for all three.

### 1. Fill in a form (no code)

- [Share a drive](https://github.com/RayenMnif/insat-workspace/issues/new?template=add-drive.yml): paste the link, then say which program and year it is for.
- [Report a problem](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml): a dead link, a missing subject, a mistake or a question.

### 2. Add links from your browser (no installation)

All the content is in a few text files, which you can edit on GitHub:

1. Open the file: [`fields.json`](https://github.com/RayenMnif/insat-workspace/edit/master/src/data/fields.json) for every program except MPI, or [`drives.json`](https://github.com/RayenMnif/insat-workspace/edit/master/src/data/drives.json) for MPI drives. If GitHub offers to fork the repository, accept: it makes your own copy to edit.
2. Add your links by copying the format of the ones already there. [Edit the content](#edit-the-content) has examples. Put a comma between two items, but not after the last one.
3. Click **Commit changes**, then follow the steps to open a pull request, which is a request to add your change to the site.

Automatic checks look for mistakes in the file, and a maintainer reviews the change. Once it is merged, the site updates by itself.

### 3. Improve the site (code)

Fork the repository, make your change, [run it locally](#run-it-locally) and open a pull request. For a big change, [open an issue](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml) first so we can agree on it before you spend time on it.

Please keep the project free of frameworks and npm packages. That is what lets a future student pick it up years from now and have it still work.

### Before you share a link

- Only share files you are allowed to redistribute.
- Set the folder to "Anyone with the link" can **view**, not edit.
- Check that it contains no personal information, such as ID cards, phone numbers or grades.
- Host it on an account you will keep after you graduate.

## Keeping it alive

Students graduate, so the project has to be easy to hand over:

- **Easy to host.** The site is plain files, with no database or server to maintain. Anyone can [put a copy online](#deployment).
- **Easy to understand.** The content is readable text, and the code has no packages to update.
- **The weak point is the files.** This repository stores links, not the documents themselves. If someone deletes their drive, its content is gone. If you find a dead link, report it. If you have a copy of the files, share it.

If you would like to help look after your program's pages or review contributions, [tell us](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml).

## What the site does

- **Search** across every program, subject, link, video and drive. It ignores accents and tolerates small typos. Press `/` or `Ctrl`/`Cmd` + `K` to open it.
- **Favorites**: star a drive to find it again on the homepage.
- **Study timer** with Pomodoro, countdown and free modes, plus focus stats. It keeps running if you reload or leave the page. A small study character (male or female) follows the timer, works in daylight or at night depending on the hour, reacts when touched, celebrates finished sessions, and can be hidden. It looks up when you pause, and naps through the long break. Pages pile up as a session goes on, each focus session of the day adds a book to its desk, and each day in a row adds a tally mark on the wall, up to 30. The window (day, sunset or night), lamp, mug, laptop, plant and book all react to a click.
- **Grade calculator** for your weighted average, per semester and overall. Switch between the years of a program. Coefficients and DS/TP/exam weights are built in for every program and year. Some MPI subjects let you switch the TP on or off.
- **Light and dark themes.**

Favorites, marks, timer stats and the theme stay in your browser.

## Edit the content

All content is JSON in `src/data/`. Search, page counts and the sitemap update on the next build.

| File | Contains |
| --- | --- |
| `fields.json` | All programs, and the content of every program except MPI |
| `grading.json` | Calculator subjects, coefficients and weights for every program except MPI |
| `drives.json` | MPI shared drives, by year, and the archive |
| `subjects.json` | MPI subjects and their links |
| `videos.json` | MPI videos and playlists |
| `links.json` | Other useful websites for MPI |
| `site.json` | Site name, homepage text, footer note, site URL and repository URL |

### Add drives or videos to a program

In `fields.json`, find the program and add them to its `libraries`, under the year. Use 1 for CBA, which lasts one year, and 2 to 5 for the engineering programs.

```json
"libraries": {
  "2": {
    "drives": [{ "title": "GL2 2025", "url": "https://drive.google.com/..." }],
    "videos": [{ "title": "Playlist name", "url": "https://www.youtube.com/..." }]
  }
}
```

### Add subjects to a program

In `fields.json`, add them to the program's `subjects`. Only `title` and `year` are required.

```json
"subjects": [
  {
    "title": "Base de données",
    "year": 2,
    "semester": 1,
    "tags": ["BD"],
    "links": [{ "title": "TD 1", "url": "https://..." }]
  }
]
```

- **`tags`** are the short names students use. They work in search.
- **`fullTitle`** is a clearer name to display. Use it instead of changing `title`, because the calculator saves marks under `title`.

### Add coefficients to the calculator

In `grading.json`, list the program's subjects as written in its plan d'études, each with a `title`, `year`, `semester` and `coefficient`. `weights` adds the DS, TP and exam boxes; without it, the subject has one mark. If you rename a subject, put its old name in `savedAs` so saved marks are kept.

### Add MPI content

- **Drives** go in `drives.json`, in the `items` of their academic year. Each one needs a `title` and a `url`.
- **Subjects** need a `slug`, `title`, `category` (`mathematiques`, `informatique`, `physique` or `langues`), a one-sentence `summary` and `links`. `tags` are optional and searchable; the tag `semester 1` or `semester 2` also sets the subject's semester. Each subject gets a page at `subjects/<slug>`.
- **Videos** need a `title`, `subject`, `url` and `thumb`. The thumbnail is a WebP file, 480px wide, in `src/assets/img/videos/`. List subject slugs in the optional `subjects` array to show the video on those subject pages too.

Pages with no content yet show a short message and stay out of search engines until something is added.

## Run it locally

You need Git and Node.js 20 or newer. There are no packages to install. If you plan to open a pull request, clone your fork instead.

```bash
git clone https://github.com/RayenMnif/insat-workspace.git
cd insat-workspace
npm run build        # generate dist/
npm run preview      # serve dist/ at http://localhost:8080
```

Run `npm run build` again after each change, then reload the page. Before you open a pull request, run the tests too:

```bash
npm test             # run the tests
npm run check-links  # optional: look for dead external links (needs the network)
```

The build stops with a clear error if a data file is invalid, an internal link is broken, a video thumbnail is missing or a page's SEO metadata is wrong.

`check-links` lists dead links separately from sites that block automated checks, which you have to open by hand. It can't tell when a Drive or MEGA folder is private or empty.

## How it works

A small Node.js script turns the JSON files into static HTML. The browser code is a few plain JavaScript modules, and the search index loads only when someone searches.

```text
src/
├── data/        Content (JSON)
├── templates/   Page layout, shared components, icons and pages
├── styles/      One stylesheet, mobile first
├── scripts/     Browser code; the *-core.js files hold the tested logic
└── assets/      Images and the Montserrat font
scripts/         Build, preview, data validation, link and SEO checks
test/            Tests, using Node's built-in runner
design/          Full-size INSAT logo (not published)
dist/            Generated site (not committed)
```

The colors come from the INSAT logo: maroon `#830709`, navy `#263a48`, gold `#ad9261` and olive green. They are defined once, for both themes, at the top of `src/styles/main.css`.

Addresses from the original MPI site, such as `algo1.html` and `files.html`, redirect to the new pages so old bookmarks keep working.

## Deployment

Every push to `master` updates the site on Vercel. `.github/workflows/ci.yml` runs the tests and checks the build on every push to `master` and every pull request.

<details>
<summary>Put your own copy online with Vercel</summary>

1. Fork this repository and import your fork in the Vercel dashboard. Vercel reads the build command (`npm run build`) and output directory (`dist`) from `vercel.json`; the framework preset is Other.
2. Set the site address, including the trailing slash. Either change `url` in `src/data/site.json` (default `https://insat-workspace.vercel.app/`), or add a `SITE_URL` environment variable in **Project Settings → Environment Variables**, which takes priority. Update it if Vercel gives the project a different domain.
3. Change `repoUrl` in `src/data/site.json` so the footer and issue links point to your repository.
4. Deploy from the dashboard or push to `master`.
5. To help search engines find the site, add it to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), then submit `sitemap.xml`.

</details>

## Credits

- **[MPI-Ressources-workspace](https://github.com/MedAminHaffouz/MPI-Ressources-workspace)** by [MedAminHaffouz](https://github.com/MedAminHaffouz): the original MPI site, and the source of nearly all the MPI drives, subject links and videos.
- **[Everyone who has contributed](https://github.com/RayenMnif/insat-workspace/graphs/contributors)** to this repository, and the students who share their drives, notes and exams.
- **[Montserrat](https://github.com/JulietaUla/Montserrat)**, the heading font, under the [SIL Open Font License](src/assets/fonts/OFL.txt).

## License

The code is open source under the [MIT License](LICENSE): you can use, change and share it.

The license covers only the code. The INSAT name and logo belong to INSAT, the courses, exams and videos belong to their authors, and the Montserrat font keeps its own license.
