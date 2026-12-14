/** A piece of an excerpt; `match` marks a word that matches the query. */
interface Segment {
    text: string;
    match: boolean;
}

/**
 * Lowercase text and strip diacritics ("Lekárnička" → "lekarnicka"). Every
 * character maps to exactly one character, so an index in the folded text is
 * the same index in the original.
 */
export function foldText(text: string) {
    let folded = "";
    for (const char of text) {
        const plain = char.toLowerCase().normalize("NFD").replaceAll(/\p{M}/gu, "");
        folded += plain.length === char.length ? plain : char;
    }
    return folded;
}

/**
 * Split text into unique search tokens: words and numbers without diacritics,
 * so "první" and "prvni" give the same token. Used for both the index and
 * the query.
 */
export function tokenize(text: string) {
    const words = foldText(text)
        .split(/[^\p{L}\p{N}]+/u)
        .filter((word) => word !== "");
    return [...new Set(words)];
}

// Values of the text attributes of a component tag (alt, caption, label, title).
const textAttributePattern = /\b(?:alt|caption|label|title)="(?<value>[^"]*)"/gu;

function componentText(tag: string) {
    return [...tag.matchAll(textAttributePattern)].map((match) => match.groups?.value).join(" ");
}

/** Markdown/MDX prose (outside code blocks) → plain text. */
function proseToText(markdown: string) {
    return (
        markdown
            // MDX imports and exports
            .replaceAll(/^(?:import|export)\s.*$/gmu, "")
            .replaceAll(/<!--.*?-->/gsu, "")
            // HTML and component tags: keep only their alt/caption/label/title text.
            .replaceAll(/<\/?[A-Za-z][^>]*>/gsu, componentText)
            // MDX expressions such as {siteUrl("/")}
            .replaceAll(/\{[^{}]*\}/gu, "")
            // ![alt](src) → alt, [text](href) → text
            .replaceAll(/!?\[(?<text>[^\]]*)\]\([^)]*\)/gu, "$<text>")
            // Table separator rows, then table cell borders
            .replaceAll(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gmu, "")
            .replaceAll("|", " ")
            // Heading, quote and list markers at the start of a line
            .replaceAll(/^\s*(?:#{1,6}|>|[-*+]|\d+\.)\s+/gmu, "")
            // Emphasis and inline code markers
            .replaceAll(/\*{1,3}|_{2,3}|`/gu, "")
    );
}

/**
 * Markdown/MDX page source → plain text for the search index. Drops the front
 * matter, imports, Markdown syntax and component markup, keeps the text of
 * code blocks and the alt text and captions of images.
 */
export function toPlainText(source: string) {
    const body = source.replace(/^---\n.*?\n---\n/su, "");
    // Odd parts are the contents of fenced code blocks.
    const parts = body.split(/^```.*$/mu);
    const text = parts.map((part, index) => (index % 2 === 1 ? part : proseToText(part)));
    return text.join(" ").replaceAll(/\s+/gu, " ").trim();
}

/** Index of the first whitespace at or after `from`, or `fallback` if there is none. */
function nextSpace(text: string, from: number, fallback: number) {
    const index = text.slice(from).search(/\s/u);
    return index === -1 ? fallback : from + index;
}

/**
 * About `length` characters of `text` around the first word that matches the
 * query, split into segments with every matching word marked. A word matches
 * when it starts with a query token, ignoring case and diacritics. Returns an
 * empty array when nothing in the text matches.
 */
export function excerpt(text: string, query: string, length = 180): Segment[] {
    const terms = tokenize(query);
    if (terms.length === 0) {
        return [];
    }
    const folded = foldText(text);
    // Tokens contain only letters and numbers, so they need no escaping.
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${terms.join("|")})[\\p{L}\\p{N}]*`, "gu");
    const first = folded.search(pattern);
    if (first === -1) {
        return [];
    }

    // Start a third of the way before the first match, at a word boundary.
    let start = Math.max(0, first - Math.floor(length / 3));
    if (start > 0) {
        start = nextSpace(text, start, first) + 1;
    }
    const end =
        start + length >= text.length ? text.length : nextSpace(text, start + length, text.length);

    const segments: Segment[] = [];
    let position = start;
    for (const match of folded.slice(start, end).matchAll(pattern)) {
        const matchStart = start + match.index;
        const matchEnd = matchStart + match[0].length;
        if (matchStart > position) {
            segments.push({ text: text.slice(position, matchStart), match: false });
        }
        segments.push({ text: text.slice(matchStart, matchEnd), match: true });
        position = matchEnd;
    }
    if (end > position) {
        segments.push({ text: text.slice(position, end), match: false });
    }
    if (start > 0) {
        segments.unshift({ text: "… ", match: false });
    }
    if (end < text.length) {
        segments.push({ text: " …", match: false });
    }
    return segments;
}

/**
 * Pick the plural form for `count` by the locale's plural rules and fill in
 * `{count}`, e.g. 3 in Slovak → the `few` form "3 výsledky".
 */
export function pluralize(
    locale: string,
    count: number,
    forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string },
) {
    const form = forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;
    return form.replaceAll("{count}", String(count));
}

/** A query word, and how many typos it may have: none in short words, where one would match too much. */
export function searchTerms(query: string) {
    return tokenize(query).map((term) => ({ term, tolerance: term.length >= 5 ? 1 : 0 }));
}

interface Hit {
    id: string;
    score: number;
}

/**
 * Combine the hits of one search per query term: keep the documents that
 * every term found, best total score first.
 */
export function intersectHits(hitsPerTerm: Hit[][]) {
    const [first = [], ...rest] = hitsPerTerm;
    const scores = new Map(first.map((hit) => [hit.id, hit.score]));
    for (const hits of rest) {
        const termScores = new Map(hits.map((hit) => [hit.id, hit.score]));
        for (const [id, score] of scores) {
            const termScore = termScores.get(id);
            if (termScore === undefined) {
                scores.delete(id);
            } else {
                scores.set(id, score + termScore);
            }
        }
    }
    return [...scores].toSorted((a, b) => b[1] - a[1]).map(([id]) => id);
}

/** The words of the query, as typed, whose search token is one of `tokens`; each word once. */
export function queryWords(query: string, tokens: string[]) {
    const wanted = new Set(tokens);
    const words = new Map<string, string>();
    for (const word of query.split(/[^\p{L}\p{N}]+/u)) {
        const token = foldText(word);
        if (wanted.has(token) && !words.has(token)) {
            words.set(token, word);
        }
    }
    return [...words.values()];
}

const quotes: Record<string, [string, string]> = {
    sk: ["„", "“"],
    cs: ["„", "“"],
    en: ["“", "”"],
};

/** Quote each word in the locale's style and join them into a list: „a“, „b“ a „c“. */
export function quoteList(locale: string, words: string[]) {
    const [open, close] = quotes[locale] ?? ["“", "”"];
    return new Intl.ListFormat(locale, { type: "conjunction" }).format(
        words.map((word) => `${open}${word}${close}`),
    );
}
