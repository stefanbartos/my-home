# my-home

Personal notes published as a small static site, built with [Astro](https://astro.build):

- **SCI**: study notes for the _Instruktor lezení na skalách_ (rock climbing instructor) course
- **Prvni pomoc**: first-aid kit and procedure notes
- **Frontend Best Practices**: short frontend notes, starting with security

## Run locally

Requires the Node.js version in `.node-version`.

```sh
npm ci
npm run dev       # dev server at http://localhost:4321/my-home/
npm run build     # production build into dist/
npm run preview   # serve the production build
npm run lint         # oxlint: bugs and suspicious patterns (runs in CI)
npm run lint:fallow  # unused code, duplication, complexity (runs in CI)
npm run check        # type-check .astro and .ts files (runs in CI)
npm run check:a11y   # axe accessibility check of dist/, light and dark (runs in CI)
npm test             # Vitest unit tests for src/utils (runs in CI)
npm run check:images # warn about EXIF/XMP/IPTC metadata in src/assets/images (runs in CI)
```

## Project layout

| Path                        | What's there                                                          |
| --------------------------- | --------------------------------------------------------------------- |
| `src/pages/`                | One file per page (`.md`, or `.mdx` when a page uses components)      |
| `src/layouts/Default.astro` | Shared page layout                                                    |
| `src/components/`           | Layout parts and page bodies shared by the language routes            |
| `src/components/ui/`        | Base UI components for pages: `Button`, `Img`, `YouTube`, `MapyEmbed` |
| `src/assets/images/`        | Source images, processed by Astro at build time                       |
| `src/utils/`                | Helper functions, with their Vitest tests (`*.test.ts`)               |
| `TASKS.md`                  | Improvement backlog                                                   |

To add an image to an `.mdx` page, import it and use the `Img` component with an `alt` description:

```mdx
import Img from "../components/ui/Img.astro";
import photo from "../assets/images/photo.jpg";

<Img src={photo} alt="What the photo shows" width={800} />
```

## Deployment

Every push to `main` builds the site with GitHub Actions (`.github/workflows/pages.yml`) and deploys `dist/` with the official GitHub Pages actions (repo Settings → Pages → Source: "GitHub Actions"). Pull requests only build. The site is served under the `/my-home` base path (see `astro.config.mjs`).

Every build also checks the internal links and `#anchors` of the built site with [lychee](https://lychee.cli.rs), so a broken one fails the build. External links are checked once a week by `.github/workflows/links.yml`. A dead one fails that run and GitHub sends the usual failure email. Exclusions and retries are in `lychee.toml`.

Every build also runs [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) on a few representative pages (listed in `lighthouserc.json`), one run each, in a separate job alongside the build so it doesn't delay the other checks or the deploy. An accessibility, best-practices or SEO score below its threshold, or a page heavier than its byte budget, fails the build. Performance scores only warn, because they vary between CI runners. The full reports are attached to the workflow run as the `lighthouse-reports` artifact. To run it locally after `npm run build`, use `npm run lighthouse` (it needs Chrome). The reports land in `.lighthouseci/reports/`.

Every build also checks the images in `src/assets/images/` for EXIF, XMP and IPTC metadata, such as the device, the date taken and the GPS position (`scripts/check-image-metadata.ts`). For now it only warns: each image with metadata gets a warning annotation on the workflow run and a row in a table on the run's summary page. ICC colour profiles are allowed. Strip metadata as described in the add-photos skill (`.claude/skills/add-photos/SKILL.md`).

Every build also runs [axe-core](https://github.com/dequelabs/axe-core) on each built page in light and dark mode (`scripts/check-a11y.ts`). Any WCAG 2.2 A/AA or best-practice violation fails the build. To run it locally, install Playwright's Chromium once with `./node_modules/.bin/playwright install chromium`, then run `npm run build && npm run check:a11y`.
