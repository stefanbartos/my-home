import { describe, expect, test } from "vitest";
import {
    excerpt,
    foldText,
    intersectHits,
    pluralize,
    queryWords,
    quoteList,
    searchTerms,
    tokenize,
    toPlainText,
} from "./search";

describe("foldText", () => {
    test("lowercases and strips Slovak and Czech diacritics", () => {
        expect(foldText("Lekárnička, ĽUBOVŇA, první, Říp, ô ä ď")).toBe(
            "lekarnicka, lubovna, prvni, rip, o a d",
        );
    });

    test("keeps the length of the text", () => {
        const text = "Veľký Kriváň – 1 709 m 🏔️";
        expect(foldText(text)).toHaveLength(text.length);
    });
});

describe("tokenize", () => {
    test("splits text into unique words without diacritics", () => {
        expect(tokenize("Prvá pomoc (PP) – prvá pomoc!")).toStrictEqual(["prva", "pomoc", "pp"]);
    });

    test("keeps numbers and splits on punctuation", () => {
        expect(tokenize("3 000 m, 4:40, mapy.com")).toStrictEqual([
            "3",
            "000",
            "m",
            "4",
            "40",
            "mapy",
            "com",
        ]);
    });

    test("returns no tokens for an empty query", () => {
        expect(tokenize("  – ")).toStrictEqual([]);
    });
});

describe("toPlainText", () => {
    test("drops front matter, imports and Markdown syntax", () => {
        const source = [
            "---",
            "title: Test",
            "---",
            "",
            'import Img from "../components/ui/Img.astro";',
            "",
            "# Nadpis",
            "",
            "Text s **tučným**, *kurzívou*, `kódom` a [odkazom](https://example.com).",
            "",
            "- položka",
            "> citát",
        ].join("\n");
        expect(toPlainText(source)).toBe(
            "Nadpis Text s tučným, kurzívou, kódom a odkazom. položka citát",
        );
    });

    test("keeps the alt text and caption of components, not their code", () => {
        const source = '<Img\n  src={img_les}\n  alt="Les v hmle"\n  caption="Inverzia"\n/>';
        expect(toPlainText(source)).toBe("Les v hmle Inverzia");
    });

    test("keeps the alt text of Markdown images and drops MDX expressions", () => {
        expect(toPlainText('![Hrebeň](./a.jpg) <Button href={url("/")} />')).toBe("Hrebeň");
    });

    test("keeps the contents of code blocks as they are", () => {
        const source = "Príklad:\n\n```yaml\nimage: node@sha256:<digest>\n```\n";
        expect(toPlainText(source)).toBe("Príklad: image: node@sha256:<digest>");
    });

    test("drops table borders", () => {
        expect(toPlainText("| A | B |\n| --- | :-: |\n| 1 | 2 |")).toBe("A B 1 2");
    });
});

describe("excerpt", () => {
    test("marks every word that starts with a query word, ignoring diacritics", () => {
        expect(excerpt("Moja lekárnička a lekárničky.", "lekarn")).toStrictEqual([
            { text: "Moja ", match: false },
            { text: "lekárnička", match: true },
            { text: " a ", match: false },
            { text: "lekárničky", match: true },
            { text: ".", match: false },
        ]);
    });

    test("doesn't match inside a word", () => {
        expect(excerpt("Nezbudská Lúčka", "bud")).toStrictEqual([]);
    });

    test("cuts long text around the first match at word boundaries", () => {
        const text = `${"slovo ".repeat(50)}Rozsutec ${"slovo ".repeat(50)}`.trim();
        const segments = excerpt(text, "rozsutec", 60);
        expect(segments.at(0)).toStrictEqual({ text: "… ", match: false });
        expect(segments.at(-1)).toStrictEqual({ text: " …", match: false });
        expect(segments.find((segment) => segment.match)?.text).toBe("Rozsutec");
        expect(segments[1]?.text.startsWith("slovo")).toBe(true);
    });

    test("returns no segments when nothing matches", () => {
        expect(excerpt("Malá Fatra", "tatry")).toStrictEqual([]);
        expect(excerpt("Malá Fatra", " ")).toStrictEqual([]);
    });
});

describe("searchTerms", () => {
    test("allows one typo only in words of five or more letters", () => {
        expect(searchTerms("PP ferata")).toStrictEqual([
            { term: "pp", tolerance: 0 },
            { term: "ferata", tolerance: 1 },
        ]);
    });
});

describe("intersectHits", () => {
    test("keeps the documents every term found, best total score first", () => {
        const hits = [
            [
                { id: "a", score: 1 },
                { id: "b", score: 3 },
                { id: "c", score: 5 },
            ],
            [
                { id: "a", score: 4 },
                { id: "b", score: 1 },
            ],
        ];
        expect(intersectHits(hits)).toStrictEqual(["a", "b"]);
    });

    test("returns nothing without terms", () => {
        expect(intersectHits([])).toStrictEqual([]);
    });
});

describe("pluralize", () => {
    const forms = { one: "{count} výsledok", few: "{count} výsledky", other: "{count} výsledkov" };

    test("picks the Slovak plural form", () => {
        expect(pluralize("sk", 1, forms)).toBe("1 výsledok");
        expect(pluralize("sk", 3, forms)).toBe("3 výsledky");
        expect(pluralize("sk", 5, forms)).toBe("5 výsledkov");
    });

    test("falls back to the other form", () => {
        expect(pluralize("en", 2, { one: "{count} result", other: "{count} results" })).toBe(
            "2 results",
        );
    });
});

describe("queryWords", () => {
    test("returns the words as typed whose token is given, each once", () => {
        expect(queryWords("Kriváň xyz krivan, Abc", ["krivan", "abc"])).toStrictEqual([
            "Kriváň",
            "Abc",
        ]);
    });

    test("returns nothing when no token matches", () => {
        expect(queryWords("Malá Fatra", ["tatry"])).toStrictEqual([]);
    });
});

describe("quoteList", () => {
    test("quotes and joins words in Slovak style", () => {
        expect(quoteList("sk", ["a", "b", "c"])).toBe("„a“, „b“ a „c“");
    });

    test("quotes and joins words in English style", () => {
        expect(quoteList("en", ["a", "b"])).toBe("“a” and “b”");
    });

    test("quotes a single word", () => {
        expect(quoteList("sk", ["xyz"])).toBe("„xyz“");
    });
});
