type ShortcutEvent = Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;

/** Whether `navigator.platform` is an Apple one, where shortcuts use ⌘ instead of Ctrl. */
export function isApplePlatform(platform: string) {
    return /^(?:Mac|iPhone|iPad|iPod)/u.test(platform);
}

/**
 * Whether a key press is the search shortcut: ⌘K on Apple devices, Ctrl+K elsewhere.
 * Ctrl+K is left alone on a Mac, where it deletes to the end of the line in text fields.
 */
export function isSearchShortcut(event: ShortcutEvent, apple: boolean) {
    const modifier = apple ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
    return modifier && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k";
}
