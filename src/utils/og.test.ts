import { describe, expect, test } from "vitest";
import { ogLocale } from "./og";

describe("ogLocale", () => {
    test("maps known content languages to Open Graph locales", () => {
        expect(ogLocale("sk")).toBe("sk_SK");
        expect(ogLocale("cs")).toBe("cs_CZ");
        expect(ogLocale("en")).toBe("en_US");
    });

    test("returns undefined for an unknown language", () => {
        expect(ogLocale("de")).toBeUndefined();
    });
});
