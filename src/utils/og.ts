const ogLocales: Record<string, string> = {
    sk: "sk_SK",
    cs: "cs_CZ",
    en: "en_US",
};

/** Open Graph locale for a content language, e.g. "cs" → "cs_CZ". Undefined if unknown. */
export function ogLocale(lang: string): string | undefined {
    return ogLocales[lang];
}
