import type { Locale } from "./i18n/ui";
import { localeFromPath, url } from "./i18n/ui";
import { parseFrontmatterDate } from "./utils/date";
import { toPlainText } from "./utils/search";

interface PostFrontmatter {
    title: string;
    lang?: string;
    summary?: Partial<Record<Locale, string>>;
    /** Date of the last content edit, e.g. `updated: 2026-11-19` (YAML parses it as a Date). */
    updated?: Date | string;
    /** Day the trip happened, for trip reports, e.g. `tripDate: 2026-09-11`. */
    tripDate?: Date | string;
    /** Path of the same post in the other locale, e.g. `translation: /en/mala-fatra/`. */
    translation?: string;
}

interface Post {
    /** Source file, relative to src/, e.g. `./pages/sci.mdx`. */
    file: string;
    href: string;
    title: string;
    lang: string;
    summary: Partial<Record<Locale, string>>;
    updated: Date;
    tripDate?: Date;
    /** Locale of the site chrome the post is published under. */
    locale: Locale;
    /** URL of the same post in the other locale, if it has a translation. */
    translation?: string;
}

/**
 * Every markdown page under src/pages is a post. A post with a translation is
 * listed only in its own locale, so each locale's home page shows one version.
 */
export function getPosts(locale: Locale): Post[] {
    const modules = import.meta.glob<{ frontmatter: PostFrontmatter }>("./pages/**/*.{md,mdx}", {
        eager: true,
    });
    return Object.entries(modules)
        .map(([file, mod]): Post => {
            const href = url(file.replace(/^\.\/pages/u, "").replace(/\.mdx?$/u, "/"));
            const { translation, tripDate } = mod.frontmatter;
            return {
                file,
                href,
                title: mod.frontmatter.title,
                lang: mod.frontmatter.lang ?? "sk",
                summary: mod.frontmatter.summary ?? {},
                updated: parseDate(file, "updated", mod.frontmatter.updated),
                tripDate: parseTripDate(file, tripDate),
                locale: localeFromPath(href),
                translation: translation === undefined ? undefined : url(translation),
            };
        })
        .filter((post) => post.locale === locale || post.translation === undefined)
        .toSorted((a, b) => a.title.localeCompare(b.title));
}

/** Fails the build when a page has no valid `updated` date, or an invalid `tripDate`. */
function parseDate(file: string, field: string, value: Date | string | undefined) {
    const message = `${file}: front matter needs a valid \`${field}: YYYY-MM-DD\` date`;
    if (value === undefined) {
        throw new Error(message);
    }
    try {
        return parseFrontmatterDate(value);
    } catch (error) {
        throw new Error(message, { cause: error });
    }
}

/** `tripDate` is optional: only trip reports have one. */
function parseTripDate(file: string, value: Date | string | undefined) {
    return value === undefined ? undefined : parseDate(file, "tripDate", value);
}

/** A post in the search index of one locale. */
export interface SearchDocument {
    url: string;
    title: string;
    /** Language of the post content. */
    lang: string;
    summary: string;
    text: string;
}

/** The posts listed on a locale's home page, with their text, for the search index. */
export function getSearchDocuments(locale: Locale): SearchDocument[] {
    const sources = import.meta.glob<string>("./pages/**/*.{md,mdx}", {
        query: "?raw",
        import: "default",
        eager: true,
    });
    return getPosts(locale).map((post) => ({
        url: post.href,
        title: post.title,
        lang: post.lang,
        summary: post.summary[locale] ?? "",
        text: toPlainText(sources[post.file] ?? ""),
    }));
}
