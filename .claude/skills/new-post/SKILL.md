---
name: new-post
description: Create a new page (post) on the my-home site in src/pages/ with the required front matter, imports and structure. Use when asked to add, write or start a new page, post, note or trip report.
---

# New post

Create one new page in `src/pages/`. The home page lists it automatically (`src/posts.ts`).

## 1. Gather the inputs

Work these out from the request and ask only for what's missing:

- **Slug:** the URL and file name, kebab-case, no diacritics (`mala-fatra`, `prvni-pomoc`). Check that `src/pages/<slug>.md(x)` doesn't exist yet.
- **Language (`lang`):** the language the content is written in: usually `sk` or `cs`, sometimes `en` (`favicons.md`, `frontend-best-practices.mdx`). Write the whole page in that language.
- **Title:** in the content language, with diacritics.
- **Summary:** one sentence in Slovak (`summary.sk`) and one in English (`summary.en`), in both cases regardless of `lang`.
- **Trip date (`tripDate`):** only for trip reports (hikes, via ferratas, climbing, mountaineering): the day the trip happened, or its first day, as `YYYY-MM-DD`. Ask for it if the request doesn't say. Leave it out for reference pages.
- **Table of contents:** add `toc: true` for long reference pages with many `##` sections (like `sci.mdx`). Leave it out for short pages and blog-style posts.

## 2. Pick the file type

- `.md` when the page is plain Markdown.
- `.mdx` when it uses any component: images (`Img`), videos (`YouTube`), maps (`MapyEmbed`), buttons or download links (`Button`).

## 3. Write the file

```mdx
---
layout: ../layouts/Default.astro
title: Prechod Malej Fatry
lang: sk
updated: YYYY-MM-DD
tripDate: YYYY-MM-DD
summary:
  sk: Jedna veta po slovensky.
  en: One sentence in English.
---

import Img from "../components/ui/Img.astro";
import img_example from "../assets/images/<slug>-example.jpg";

# Prechod Malej Fatry
```

- Set `updated` to today's date (`date +%F`). The build fails without it. Drop `tripDate` if the page isn't a trip report.
- Start the body with exactly one `#` heading (usually the title), then `##` and `###` with no skipped levels.
- Import only the components the page actually uses, from `../components/ui/`:
  - `Img`: `<Img src={img_x} alt="…" caption="…" />`. `alt` is required and written in the page's language. `caption` is optional and visible.
  - `YouTube`: `<YouTube url="https://www.youtube.com/watch?v=…" title="…" />`
  - `MapyEmbed`: `<MapyEmbed url="https://mapy.com/s/<code>" title="…" />`. The `url` must be the `src` from mapy.com "Share → Embed map". Never use Leaflet or OpenStreetMap components instead.
  - `Button`: for button-style links, such as a GPX download.
- Name image imports `img_<name>` and put the image files in `src/assets/images/`. Use the `add-photos` skill to prepare new photos.
- Put GPX tracks in `src/assets/gpx/<slug>.gpx` and import them with `?url`: `import gpxUrl from "../assets/gpx/<slug>.gpx?url";`
- Never hard-code the `/my-home` base path. In `.mdx`, build internal links with `url()`: `import { url as siteUrl } from "../i18n/ui";` then `href={siteUrl("/prvni-pomoc/")}`. In `.md`, use a relative link such as `[Prvá pomoc](../prvni-pomoc/)`.
- Use 2-space indentation (md/mdx). `npm run format` fixes formatting.

Look at `src/pages/mala-fatra.mdx` for a complete example of a trip report with photos, a map and a GPX download.

## 4. Verify

Run the checks from CLAUDE.md step 2. `npm run build` catches missing front matter and broken imports, and `npm run check:a11y` catches empty or missing `alt` text and heading problems. Open http://localhost:4321/my-home/<slug>/ with `npm run dev` if the user wants to see it.
