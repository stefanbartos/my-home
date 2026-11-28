---
name: add-photos
description: Prepare photos for the my-home site - downsize, strip EXIF/GPS metadata, rename to kebab-case into src/assets/images/, and write the Img imports and tags with alt text. Use when the user gives photos (files or a folder) to add to a page.
---

# Add photos

The repo is public, so committed originals are public too. Never copy a camera or phone photo into the repo as it is: it may be 5–10 MB and carry GPS coordinates, the device model and the time it was taken.

## 1. Plan the names

- Ask which page the photos are for, unless it's clear.
- Name each file `<page-slug>-<what-it-shows>.jpg`: kebab-case, ASCII only, no diacritics (`mala-fatra-velky-rozsutec.jpg`). Look at the photo to choose the name.
- Make sure no file in `src/assets/images/` already has that name.
- Keep the output as `.jpg`, even for HEIC or PNG photos (PNG only for screenshots or diagrams with sharp edges and text, through the same command with `.png()` instead of `.jpeg()`). Astro generates AVIF and responsive sizes at build time.

## 2. Resize and strip metadata

Copy each source to its new name in a scratch folder first, then run this from the repo root. It uses `sharp`, which Astro already installs. It applies the EXIF rotation, scales to at most 2000 px on the long edge (never upscales) and writes a new JPEG **without any metadata** (EXIF, GPS, XMP):

```sh
node --input-type=module -e '
import sharp from "sharp";
import { basename } from "node:path";
const [out, ...files] = process.argv.slice(1);
for (const file of files) {
    const info = await sharp(file)
        .rotate()
        .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(`${out}/${basename(file)}`);
    process.stdout.write(`${basename(file)}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB\n`);
}' src/assets/images <scratch>/<page-slug>-*.jpg
```

Each file should end up well under 1 MB. If one is larger, rerun it with `quality: 75`.

Then confirm that the metadata is gone. This must print `false` for every file:

```sh
node --input-type=module -e '
import sharp from "sharp";
for (const file of process.argv.slice(1)) {
    const m = await sharp(file).metadata();
    process.stdout.write(`${file}: metadata ${Boolean(m.exif || m.xmp || m.iptc)}\n`);
}' src/assets/images/<page-slug>-*.jpg
```

Never modify or delete the user's originals.

## 3. Use them in the page

The page must be `.mdx`. Rename it from `.md` if needed. Add one import per photo after the front matter, next to the existing imports:

```mdx
import Img from "../components/ui/Img.astro";
import img_velky_rozsutec from "../assets/images/mala-fatra-velky-rozsutec.jpg";
```

Then place each photo where it belongs in the text:

```mdx
<Img
  src={img_velky_rozsutec}
  alt="Skalnaté bralá Veľkého Rozsutca nad zalesnenou dolinou"
  caption="Veľký Rozsutec, 1 609 m"
/>
```

- **`alt`**: required, in the page's language (`lang` in the front matter). Describe what the photo shows for someone who can't see it: the place, the subject and anything the text refers to. Don't start with "Fotka…" or "Obrázok…", and don't repeat the caption word for word. Use `alt=""` only for purely decorative images.
- **`caption`**: optional, short and visible. Use it for names, places and heights.
- Don't set a width: `Img` sizes the photo itself. Large landscape photos break out of the text column, and portrait photos are capped by the viewport height.
- Look at each photo before writing its `alt`. Ask the user about places or people you can't identify instead of guessing.

## 4. Verify

Changing the page's content means setting its `updated` front matter to today (`date +%F`). Run the checks from CLAUDE.md step 2. The build fails on a wrong import path, and `npm run check:a11y` fails on missing `alt` text.
