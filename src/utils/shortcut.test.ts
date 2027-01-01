import { describe, expect, test } from "vitest";
import { isApplePlatform, isSearchShortcut } from "./shortcut";

const press = (overrides: Partial<Parameters<typeof isSearchShortcut>[0]>) => ({
    key: "k",
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    ...overrides,
});

describe("isApplePlatform", () => {
    test.each(["MacIntel", "iPhone", "iPad"])("accepts %s", (platform) => {
        expect(isApplePlatform(platform)).toBe(true);
    });

    test.each(["Win32", "Linux x86_64", ""])("rejects %j", (platform) => {
        expect(isApplePlatform(platform)).toBe(false);
    });
});

describe("isSearchShortcut", () => {
    test("is Cmd+K on Apple devices", () => {
        expect(isSearchShortcut(press({ metaKey: true }), true)).toBe(true);
        expect(isSearchShortcut(press({ ctrlKey: true }), true)).toBe(false);
    });

    test("is Ctrl+K elsewhere", () => {
        expect(isSearchShortcut(press({ ctrlKey: true }), false)).toBe(true);
        expect(isSearchShortcut(press({ metaKey: true }), false)).toBe(false);
    });

    test("works with Caps Lock on", () => {
        expect(isSearchShortcut(press({ key: "K", ctrlKey: true }), false)).toBe(true);
    });

    test("ignores other keys and extra modifiers", () => {
        expect(isSearchShortcut(press({}), false)).toBe(false);
        expect(isSearchShortcut(press({ key: "j", ctrlKey: true }), false)).toBe(false);
        expect(isSearchShortcut(press({ ctrlKey: true, shiftKey: true }), false)).toBe(false);
        expect(isSearchShortcut(press({ ctrlKey: true, altKey: true }), false)).toBe(false);
    });
});
