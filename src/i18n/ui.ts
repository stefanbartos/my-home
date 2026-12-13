const locales = ["sk", "en"] as const;
export type Locale = (typeof locales)[number];
const defaultLocale: Locale = "sk";

const base = import.meta.env.BASE_URL.replace(/\/$/u, "");

/** Absolute URL for a path inside the site, e.g. url("/sci/") → "/my-home/sci/". */
export function url(path: string) {
    return `${base}${path}`;
}

/** Locale of the site chrome for a URL path: pages under `/en/` are English, the rest Slovak. */
export function localeFromPath(path: string): Locale {
    return path.startsWith(url("/en/")) ? "en" : defaultLocale;
}

/** Contact page URL for a locale. */
export function contactUrl(lang: Locale) {
    return url(lang === defaultLocale ? "/kontakt/" : `/${lang}/contact/`);
}

/** Search page URL for a locale. */
export function searchUrl(lang: Locale) {
    return url(lang === defaultLocale ? "/hladat/" : `/${lang}/search/`);
}

/** Home page URL for a locale. */
export function homeUrl(lang: Locale) {
    return url(lang === defaultLocale ? "/" : `/${lang}/`);
}

const ui = {
    sk: {
        "site.description": "Blog Štefana Bartoša o lezení, jachtingu, motorkách, outdoore a IT.",
        skip: "Preskočiť na obsah",
        "nav.label": "Hlavná navigácia",
        "nav.home": "Domov",
        "nav.posts": "Články",
        "nav.about": "O mne",
        "nav.contact": "Kontakt",
        "nav.search": "Hľadať",
        "lang.switch": "Switch to English",
        "lang.other": "EN",
        "theme.dark": "Tmavý režim",
        "lightbox.label": "Prehliadač obrázkov",
        "lightbox.close": "Zavrieť",
        "lightbox.prev": "Predchádzajúci obrázok",
        "lightbox.next": "Ďalší obrázok",
        "code.copy": "Kopírovať kód",
        "code.copied": "Skopírované",
        updated: "Naposledy upravené",

        "notFound.title": "Stránka sa nenašla",
        "notFound.text":
            "Odkaz, ktorý ste otvorili, je nefunkčný alebo stránka bola presunutá či odstránená.",
        "notFound.home": "Späť na úvod",

        "search.title": "Hľadať",
        "search.description": "Vyhľadávanie v článkoch.",
        "search.lead":
            "Hľadajte v názvoch, zhrnutiach aj v celom texte článkov. Diakritiku písať nemusíte a stačí aj začiatok slova.",
        "search.label": "Hľadaný výraz",
        "search.loading": "Načítavam…",
        "search.error": "Vyhľadávanie sa nepodarilo načítať. Skúste obnoviť stránku.",
        "search.none": "Pre „{query}“ sa nič nenašlo.",
        "search.missing.one":
            "Slovo {words} sa nenachádza v žiadnom článku. Skontrolujte pravopis alebo skúste iné slovo.",
        "search.missing.few":
            "Slová {words} sa nenachádzajú v žiadnom článku. Skontrolujte pravopis alebo skúste iné slová.",
        "search.missing.other":
            "Slová {words} sa nenachádzajú v žiadnom článku. Skontrolujte pravopis alebo skúste iné slová.",
        "search.combination":
            "Každé slovo sa v niektorom článku nachádza, ale žiadny neobsahuje všetky naraz. Výsledky musia obsahovať všetky zadané slová, skúste ich zadať menej.",
        "search.one": "{count} výsledok",
        "search.few": "{count} výsledky",
        "search.other": "{count} výsledkov",

        "contact.title": "Kontakt",
        "contact.description": "Napíšte mi správu cez kontaktný formulár.",
        "contact.lead":
            "Máte otázku, postreh k článku alebo len chcete pozdraviť? Napíšte mi a ozvem sa vám e-mailom.",
        "contact.name": "Meno",
        "contact.email": "E-mail",
        "contact.message": "Správa",
        "contact.send": "Odoslať správu",
        "contact.sending": "Odosielam…",
        "contact.success": "Ďakujem, správa bola odoslaná. Ozvem sa čo najskôr.",
        "contact.error":
            "Správu sa nepodarilo odoslať. Skúste to prosím znova alebo ma kontaktujte cez LinkedIn.",
        "contact.subject": "Nová správa z webu",
        "contact.privacy":
            "Formulár odosiela správu cez službu Web3Forms na môj e-mail. Meno a e-mail použijem len na odpoveď.",
        "contact.other": "Alebo ma nájdete na",

        "hero.eyebrow": "Ahoj, ja som",
        "hero.lead":
            "Frontend developer. Píšem o webovom vývoji, lezení a ďalších veciach, ktorým sa venujem.",

        "posts.eyebrow": "Zápisník",
        "posts.title": "Články",

        "about.eyebrow": "O mne",
        "about.title": "Kto tu píše",
        "about.p1":
            "Som frontend developer so zameraním na rýchle, prístupné a dobre použiteľné webové rozhrania. Vo voľnom čase sa venujem lezeniu, jachtingu a motorkám.",
        "about.p2": "Na tomto blogu zdieľam poznámky a skúsenosti z práce aj z voľného času.",
        "about.cred.title": "Inštruktor športových ciest (SCI)",
        "about.cred.text":
            "Kvalifikovaný inštruktor podľa Národnej sústavy kvalifikácií, s prípravou na Českom horolezeckom zväze.",
    },
    en: {
        "site.description":
            "Štefan Bartoš's personal blog – notes from code, from the road and everything in between.",
        skip: "Skip to content",
        "nav.label": "Main navigation",
        "nav.home": "Home",
        "nav.posts": "Posts",
        "nav.about": "About",
        "nav.contact": "Contact",
        "nav.search": "Search",
        "lang.switch": "Prepnúť do slovenčiny",
        "lang.other": "SK",
        "theme.dark": "Dark theme",
        "lightbox.label": "Image viewer",
        "lightbox.close": "Close",
        "lightbox.prev": "Previous image",
        "lightbox.next": "Next image",
        "code.copy": "Copy code",
        "code.copied": "Copied",
        updated: "Last updated",

        "notFound.title": "Page not found",
        "notFound.text": "The link you followed is broken, or the page has been moved or removed.",
        "notFound.home": "Back home",

        "search.title": "Search",
        "search.description": "Search the posts.",
        "search.lead":
            "Search the titles, summaries and full text of the posts. You can leave out diacritics, and the start of a word is enough.",
        "search.label": "Search term",
        "search.loading": "Loading…",
        "search.error": "Search could not be loaded. Try reloading the page.",
        "search.none": "Nothing found for “{query}”.",
        "search.missing.one":
            "The word {words} doesn't appear in any post. Check the spelling or try a different word.",
        "search.missing.few":
            "The words {words} don't appear in any post. Check the spelling or try different words.",
        "search.missing.other":
            "The words {words} don't appear in any post. Check the spelling or try different words.",
        "search.combination":
            "Each word appears in some post, but no post contains all of them. Results must contain every word you type, so try fewer words.",
        "search.one": "{count} result",
        "search.few": "{count} results",
        "search.other": "{count} results",

        "contact.title": "Contact",
        "contact.description": "Send me a message through the contact form.",
        "contact.lead":
            "Got a question, a comment on a post, or just want to say hi? Send me a message and I'll reply by email.",
        "contact.name": "Name",
        "contact.email": "Email",
        "contact.message": "Message",
        "contact.send": "Send message",
        "contact.sending": "Sending…",
        "contact.success": "Thanks, your message has been sent. I'll get back to you soon.",
        "contact.error": "The message could not be sent. Please try again or reach me on LinkedIn.",
        "contact.subject": "New message from the website",
        "contact.privacy":
            "The form sends your message to my email through Web3Forms. I only use your name and email to reply.",
        "contact.other": "You can also find me on",

        "hero.eyebrow": "Hi, I'm",
        "hero.lead":
            "Frontend developer. I write about web development, climbing and the other things I spend my time on.",

        "posts.eyebrow": "Notebook",
        "posts.title": "Posts",

        "about.eyebrow": "About",
        "about.title": "Who writes here",
        "about.p1":
            "I'm a frontend developer focused on fast, accessible and usable web interfaces. In my free time I climb, sail and ride motorbikes.",
        "about.p2": "On this blog I share notes and experience from both work and free time.",
        "about.cred.title": "Sport Climbing Instructor (SCI)",
        "about.cred.text":
            "Qualified under the Czech National Qualifications Framework (NSK), trained by the Czech Mountaineering Federation (ČHS).",
    },
} as const;

const languageNames: Record<Locale, Record<string, string>> = {
    sk: { sk: "po slovensky", cs: "po česky", en: "po anglicky" },
    en: { sk: "in Slovak", cs: "in Czech", en: "in English" },
};

/** "in Czech" etc., shown on post cards whose language differs from the page. */
export function languageName(locale: Locale, lang: string) {
    return languageNames[locale][lang] ?? lang;
}

/** Heading of the table of contents, in the page content's language (not the UI locale). */
const tocTitles: Record<string, string> = { sk: "Obsah", cs: "Obsah", en: "Contents" };

export function tocTitle(lang: string) {
    return tocTitles[lang] ?? tocTitles.en;
}

type UIKey = keyof (typeof ui)["sk"];

export function useTranslations(lang: Locale) {
    return (key: UIKey) => ui[lang][key] ?? ui[defaultLocale][key];
}
