<div align="center">

# INSAT Workspace

**Courses, past exams, videos and shared drives for INSAT students, sorted by program and subject.**

[![Tests](https://github.com/RayenMnif/insat-workspace/actions/workflows/ci.yml/badge.svg)](https://github.com/RayenMnif/insat-workspace/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-830709)](LICENSE)

[Open the site](https://insat-workspace.vercel.app/) · [Share a drive](https://github.com/RayenMnif/insat-workspace/issues/new?template=add-drive.yml) · [Report a problem](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml) · [Contribute](CONTRIBUTING.md)

<a href="https://insat-workspace.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
    <img src="docs/images/home-light.webp" width="820" alt="The INSAT Workspace homepage: a search bar, then the list of programs with the number of shared drives in each">
  </picture>
</a>

</div>

## Why it exists

Every year, INSAT students collect courses, exercises and past exams. Every year, most of it gets lost in old group chats.

INSAT Workspace keeps it in one place for the students who come next. You will find **cours, TD, TP, DS, examens and corrigés** as Google Drive and MEGA folders, video playlists and links, along with a study timer and a grade calculator that already knows your coefficients.

It is free and needs no account. It is made by students of INSAT (Institut National des Sciences Appliquées et de Technologie, Tunis) and is **not an official INSAT website**.

## What you can do with it

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/program.webp" alt="The MPI workspace, with its drives, resources, videos and subjects by semester">
      <p><strong>Browse your program.</strong> Each program has its own space for drives, subjects and videos, separated by year. Every MPI subject has a page of its own, such as <a href="https://insat-workspace.vercel.app/subjects/algebre2">Algèbre 2</a>.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/search.webp" alt="Search results for algebre, with filters for workspaces, subjects, resources, videos and drives">
      <p><strong>Search everything at once.</strong> Search ignores accents and forgives small typos. Press <kbd>/</kbd> or <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>K</kbd> on any page.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/calculator.webp" alt="The grade calculator with sample marks, a weighted average and the MPI field scores">
      <p><strong>Calculate your average.</strong> Coefficients and DS, TP and exam weights are filled in for every program and year. MPI students also see their scores for IMI, IIA, RT and GL.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/timer.webp" alt="The study timer during a focus session, with sample stats and the animated study character">
      <p><strong>Study with a timer.</strong> Pomodoro, countdown or stopwatch, with your focus time for the last 7 days. It keeps running if you leave the page, and a small character studies along with you.</p>
    </td>
  </tr>
</table>

You can also star drives to find them again on the homepage, and switch to a dark theme. Favorites, marks and timer stats are saved in your browser and never sent anywhere.

> [!NOTE]
> Some coefficients follow the 2022–2023 plan d’études. Check them against your current one; you can edit them in the calculator.

## What is covered

Every program has shared drives, but most still need more. **One link from your year is already a real contribution.**

| Program | Available now | Still missing |
| --- | --- | --- |
| [MPI](https://insat-workspace.vercel.app/mpi) | Drives, videos, and 18 subjects with their own files and links | Drives from new cohorts |
| [CBA](https://insat-workspace.vercel.app/fields/cba) | Drives, subject list | Files by subject, videos |
| [GL](https://insat-workspace.vercel.app/fields/gl) | Year 2: drives, videos, subject list | Files by subject, years 3 to 5 |
| [RT](https://insat-workspace.vercel.app/fields/rt) | Years 2 and 3: drives | Subject lists and files, videos, years 4 and 5 |
| [IIA](https://insat-workspace.vercel.app/fields/iia) | Years 2 to 4: drives, subject lists | Files by subject, videos, year 5 |
| [IMI](https://insat-workspace.vercel.app/fields/imi) | Year 2: drives, subject list | Files by subject, videos, years 3 to 5 |
| [CH](https://insat-workspace.vercel.app/fields/ch) | Years 2 to 5: drives | Subject lists and files, videos |
| [BIO](https://insat-workspace.vercel.app/fields/bio) | Year 2: drives, subject list | Files by subject, videos, years 3 to 5 |

## Contributing

You do not need to know how to code.

| You want to | Start here |
| --- | --- |
| Share a drive | [Fill in the form](https://github.com/RayenMnif/insat-workspace/issues/new?template=add-drive.yml) |
| Report a dead link or a mistake, or ask a question | [Fill in the form](https://github.com/RayenMnif/insat-workspace/issues/new?template=contact.yml) |
| Add links yourself, from your browser | [Edit the content](CONTRIBUTING.md#add-links-from-your-browser) |
| Improve the site | [Work on the code](CONTRIBUTING.md#work-on-the-code) |

Forms and edits need a free GitHub account. Before you share a link, please read [the four rules for links](CONTRIBUTING.md#before-you-share-a-link).

## Run it locally

You need Git and [Node.js](https://nodejs.org/) 20 or newer. There are no packages to install.

```bash
git clone https://github.com/RayenMnif/insat-workspace.git
cd insat-workspace
npm run build      # generate the site in dist/
npm run preview    # serve it at http://localhost:8080
```

## Built to outlive its authors

Students graduate, so the project has to be easy to hand over. It is a static site with **no framework, no npm packages, no database and no server**. The content is JSON that anyone can read, and a Node.js script turns it into plain HTML, CSS and JavaScript.

```text
src/data/        Content: drives, subjects, videos, coefficients
src/templates/   HTML pages and shared components
src/scripts/     Browser code: search, timer, calculator, favorites
src/styles/      The stylesheet
scripts/         Build, local preview and link checks
test/            Tests, run with Node's built-in test runner
docs/            Guides for contributors and maintainers
```

The weak point is the files themselves. This repository stores links, not documents, so when someone deletes a drive, its content is gone. If you have a copy of something that disappeared, please share it.

## Documentation

| Guide | What it covers |
| --- | --- |
| [Contributing](CONTRIBUTING.md) | Sharing links, setting up the project, opening a pull request |
| [Editing the content](docs/content.md) | Every data file, with examples and the rules the build checks |
| [Architecture](docs/architecture.md) | How the build, the pages and the browser code fit together |
| [Deployment](docs/deployment.md) | How the site is published, running your own copy, handing it over |

## Credits

- **[MPI-Ressources-workspace](https://github.com/MedAminHaffouz/MPI-Ressources-workspace)** by [MedAminHaffouz](https://github.com/MedAminHaffouz): the original MPI site, and the source of nearly all the MPI drives, subject links and videos.
- **[Everyone who has contributed](https://github.com/RayenMnif/insat-workspace/graphs/contributors)** to this repository, and the students who share their drives, notes and exams.
- **[Montserrat](https://github.com/JulietaUla/Montserrat)**, the heading font, under the [SIL Open Font License](src/assets/fonts/OFL.txt).

## License

The code is available under the [MIT License](LICENSE).

The license covers only the code. The INSAT name and logo belong to INSAT, the courses, exams and videos belong to their authors, and Montserrat keeps its own license.
