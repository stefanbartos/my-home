---
name: proofread
description: Proofread a page on the my-home site - typos, diacritics, grammar, heading hierarchy, alt text and link text - without changing its language, meaning or voice. Use when asked to proofread, check, review or fix the text, spelling or typos of a page.
---

# Proofread

Pages in `src/pages/` are written mostly in Slovak or Czech, a few in English. The `lang` front matter says which one. Proofread in that language only. The rules below about diacritics and typography apply to Slovak and Czech pages.

## Rules

- **Keep the language.** Never "fix" Czech into Slovak or the other way round. Watch for the common mix-ups: `ä`, `ô`, `ĺ`, `ŕ`, `dž` and `-ia`/`-ie` endings belong to Slovak, and `ě`, `ř`, `ů` to Czech. A word from the other language in the wrong page is an error.
- **Keep the author's voice.** Fix errors, not style. Don't rephrase sentences that are correct, don't make informal notes formal, and don't expand bullet-point notes into prose.
- **Keep the facts.** Don't change numbers, heights, distances, times, names, URLs or technical terms (climbing, first aid). If something looks factually wrong, ask instead of changing it.

## What to check

1. **Spelling and diacritics:** typos, missing or wrong diacritics, capitalization of place names (`Veľký Kriváň`, `Chata pod Chlebom`).
2. **Grammar and punctuation:** agreement, commas before conjunctions such as `že`, `ktorý`/`který`, `ale`. Use a typographic dash `–` with spaces between words, a space as the thousands separator (`3 000 m`, `1 468 m`) and `°C` with a space (`1 °C`).
3. **Headings:** exactly one `#`, then `##` and `###` with no skipped levels.
4. **Images:** every `Img` has an `alt` in the page's language that describes the photo. Proofread `alt` and `caption` like the body text.
5. **Links:** link text says where it goes. Flag bare URLs used as link text (`[https://…](https://…)`), but rewrite them only if the user agrees.
6. **Front matter:** `title` in the page's language. `summary.sk` in Slovak and `summary.en` in English, even on Czech pages.

Don't touch the code: imports, component props other than `alt`/`caption`/`title`, and code blocks.

## Output

1. Edit the page directly.
2. Set `updated` to today (`date +%F`) if a reader would notice the changes. Skip it if you only changed formatting or front matter.
3. Report the changes as a short list grouped by type (spelling, grammar, headings…), with before → after for anything that isn't an obvious typo, plus a separate list of questions about anything you weren't sure about and didn't change.
4. Run `npm run format:check` and `npm run build`. Run `npm run check:a11y` if you changed headings or `alt` text.
