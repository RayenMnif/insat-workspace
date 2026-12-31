# Editing the content

All content is JSON in [`src/data/`](../src/data). Search, page counts and the sitemap are updated by the next build.

| File | Contains |
| --- | --- |
| [`fields.json`](../src/data/fields.json) | All programs, and the content of every program except MPI |
| [`drives.json`](../src/data/drives.json) | MPI shared drives by academic year, and the archive |
| [`subjects.json`](../src/data/subjects.json) | MPI subjects and their links |
| [`videos.json`](../src/data/videos.json) | MPI videos and playlists |
| [`links.json`](../src/data/links.json) | Other useful websites for MPI |
| [`grading.json`](../src/data/grading.json) | Calculator subjects, coefficients and weights for every program except MPI |
| [`site.json`](../src/data/site.json) | Site name, homepage text, footer note, site URL and repository URL |

MPI has its own files because it came from an [earlier site](https://github.com/MedAminHaffouz/MPI-Ressources-workspace) and has a page for each subject.

## Every program except MPI

Find the program in `fields.json` by its `id`. Years are `1` for CBA, which lasts one year, and `2` to `5` for the engineering programs.

### Drives and videos

Add them to `libraries`, under the year:

```json
"libraries": {
  "2": {
    "drives": [{ "title": "GL2 2025", "url": "https://drive.google.com/..." }],
    "videos": [{ "title": "Playlist name", "url": "https://www.youtube.com/...", "semester": 1 }]
  }
}
```

`semester` is optional, and is `1` or `2`.

### Subjects

Add them to `subjects`:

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

| Field | Required | Meaning |
| --- | --- | --- |
| `title` | Yes | The subject's name |
| `year` | Yes | The year it is taught in |
| `semester` | No | `1` or `2` |
| `tags` | No | Short names students use. They work in search |
| `fullTitle` | No | A clearer name to display. Use it instead of changing `title` |
| `links` | No | Files and pages for this subject, each with a `title` and a `url` |

## MPI

### Drives

Add them to `drives.json`, in the `items` of their academic year. For a new academic year, add a group:

```json
{
  "id": "2026-2027",
  "title": "MPI 2026–2027",
  "items": [{ "title": "Drive MPI: cours, TD, examens", "url": "https://drive.google.com/..." }]
}
```

### Subjects

Each subject in `subjects.json` gets a page at `/subjects/<slug>`.

| Field | Required | Meaning |
| --- | --- | --- |
| `slug` | Yes | The page's address: lowercase letters, digits and hyphens |
| `title` | Yes | The subject's name |
| `category` | Yes | `mathematiques`, `informatique`, `physique` or `langues` |
| `summary` | Yes | One sentence about the content |
| `links` | Yes | At least one link, with a `title` and a `url` |
| `tags` | No | Searchable short names. `semester 1` or `semester 2` also sets the semester |

### Videos

Each video in `videos.json` needs a `title`, a `subject`, a `url` and a `thumb`. The thumbnail is a WebP image, 480px wide, in [`src/assets/img/videos/`](../src/assets/img/videos).

To show a video on subject pages too, list their slugs in `subjects`, for example `"subjects": ["algebre2"]`.

## Calculator coefficients

In `grading.json`, list each program's subjects as written in its plan d’études:

```json
{
  "title": "BDD",
  "year": 2,
  "semester": 1,
  "coefficient": 3,
  "weights": { "DS": 0.25, "TP": 0.25, "Exam": 0.5 },
  "savedAs": "Base de données"
}
```

- **`weights`** adds the DS, TP and exam boxes, and must total 1. Without it, the subject has a single mark.
- **`savedAs`** is the subject's previous name. Marks are saved in students' browsers under the name, so when you rename a subject, put the old name here to keep them.

`npm test` checks that the coefficients of each semester total 30.

The MPI coefficients are in [`src/templates/pages/average.mjs`](../src/templates/pages/average.mjs), next to the options that let students switch a TP on or off.

## When the build stops

`npm run build` stops with a message naming the problem. The usual causes:

| Message | Fix |
| --- | --- |
| `Failed to read data file` | The JSON is not valid. Look for a missing comma, or one after the last item |
| `Invalid link in …` | A link needs a `title`, and a `url` starting with `http://` or `https://` |
| `Invalid drives library for …` | Same as above, in `libraries`. Also check `semester`, if there is one |
| `Invalid subject in …` | Check the required fields, and that `year` exists for this program |
| `Internal link check failed` | A page points to something missing, often a video thumbnail |
| `SEO check failed` | A page title is longer than 70 characters, or a description is outside 50 to 170 characters |

Pages with no content yet show a short message, and stay out of search engines until something is added.
