import { describe, expect, test } from "vitest";
import { sortByValue, sortValue } from "./sort";

describe("sortValue", () => {
    test("reads plain numbers", () => {
        expect(sortValue(" 2026 ")).toBe(2026);
    });

    test.each([
        ["I", 1],
        ["III", 3],
        ["IV", 4],
        ["VI", 6],
        ["IX", 9],
        ["XI", 11],
    ])("reads the UIAA grade %s", (grade, value) => {
        expect(sortValue(grade)).toBe(value);
    });

    test("puts minus and plus a third of a grade away", () => {
        expect(sortValue("VI-")).toBeCloseTo(5.67);
        expect(sortValue("VI−")).toBeCloseTo(5.67);
        expect(sortValue("III+")).toBeCloseTo(3.33);
        expect(sortValue("7+")).toBeCloseTo(7.33);
    });

    test("uses the first grade of a range", () => {
        expect(sortValue("V/V+")).toBe(5);
    });

    test("returns undefined for other text", () => {
        expect(sortValue("")).toBeUndefined();
        expect(sortValue("?")).toBeUndefined();
        expect(sortValue("Vysoká")).toBeUndefined();
    });
});

describe("sortByValue", () => {
    const grades = ["VI-", "", "V+", "III+", "VI", "IV"];

    test("sorts in both directions with missing values last", () => {
        expect(sortByValue(grades, String, "ascending")).toStrictEqual([
            "III+",
            "IV",
            "V+",
            "VI-",
            "VI",
            "",
        ]);
        expect(sortByValue(grades, String, "descending")).toStrictEqual([
            "VI",
            "VI-",
            "V+",
            "IV",
            "III+",
            "",
        ]);
    });

    test("keeps the order of equal items and the original array", () => {
        const climbs = [
            { name: "a", year: "2026" },
            { name: "b", year: "2025" },
            { name: "c", year: "2026" },
        ];
        const sorted = sortByValue(climbs, (climb) => climb.year, "descending");
        expect(sorted.map((climb) => climb.name)).toStrictEqual(["a", "c", "b"]);
        expect(climbs.map((climb) => climb.name)).toStrictEqual(["a", "b", "c"]);
    });
});
