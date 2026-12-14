// @ts-check
import { defineConfig, fontProviders, sharpImageService } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Astro hashes only the scripts it bundles, not is:inline ones. The theme
// script must run inline before first paint, so hash its exact source here.
const themeInit = readFileSync(new URL("src/scripts/theme-init.js", import.meta.url), "utf8");
/** @type {`sha256-${string}`} */
const themeInitHash = `sha256-${createHash("sha256").update(themeInit).digest("base64")}`;

// Self-hosted variable fonts from the @fontsource-variable packages, Latin and
// Latin Extended (Slovak and Czech diacritics) only. Default.astro preloads the
// text fonts, so they are usually ready before the first paint. On a slow
// connection the "Inter fallback" faces from global.css stand in for them:
// Arial scaled to Inter's metrics, so the swap barely moves the text. Astro's
// own optimizedFallbacks is off, because its single Arial face covers every
// weight with Arial Regular and headings would render thin.
/** @typedef {ReturnType<typeof fontProviders.local>} LocalFontProvider */
/** @typedef {NonNullable<import("astro").AstroUserConfig<never, never, [LocalFontProvider]>["fonts"]>[0]} LocalFontFamily */
/** @typedef {LocalFontFamily["options"]["variants"][number]} LocalFontVariant */
/**
 * @param {string} name Font family name.
 * @param {string} pkg Package name without the @fontsource-variable/ scope.
 * @param {string} weight Weight range of the variable font.
 * @param {string[]} fallbacks Fonts to use until the font loads.
 * @returns {LocalFontFamily}
 */
const variableFont = (name, pkg, weight, fallbacks) => {
    const dir = new URL(`node_modules/@fontsource-variable/${pkg}/`, import.meta.url);
    /** @type {Record<string, string>} */
    const unicodeRanges = JSON.parse(readFileSync(new URL("unicode.json", dir), "utf8"));
    /** @param {string} subset @returns {LocalFontVariant} */
    const variant = (subset) => ({
        weight,
        style: "normal",
        src: [new URL(`files/${pkg}-${subset}-wght-normal.woff2`, dir)],
        unicodeRange: [unicodeRanges[subset]],
    });
    return {
        provider: fontProviders.local(),
        name,
        cssVariable: `--font-${pkg}`,
        fallbacks,
        optimizedFallbacks: false,
        options: { variants: [variant("latin"), variant("latin-ext")] },
    };
};

export default defineConfig({
    site: "https://stefanbartos.github.io",
    base: "/my-home",
    fonts: [
        variableFont("Inter Variable", "inter", "100 900", [
            "Inter fallback",
            "ui-sans-serif",
            "system-ui",
            "-apple-system",
            "Segoe UI",
            "sans-serif",
        ]),
        variableFont("Inter Tight Variable", "inter-tight", "100 900", [
            "Inter Tight fallback",
            "ui-sans-serif",
            "system-ui",
            "sans-serif",
        ]),
        variableFont("JetBrains Mono Variable", "jetbrains-mono", "100 800", [
            "ui-monospace",
            "SFMono-Regular",
            "Menlo",
            "monospace",
        ]),
    ],
    integrations: [
        mdx(),
        // Keep the 404 pages out of the sitemap (/404.html is skipped already).
        sitemap({ filter: (page) => !page.endsWith("/404/") }),
    ],
    markdown: {
        // The default github-dark theme greys out comments below 4.5:1 contrast.
        shikiConfig: { theme: "github-dark-default" },
    },
    image: {
        // Scale images down to fit narrow screens (never above their set size)
        // and generate a srcset with several widths.
        layout: "constrained",
        responsiveStyles: true,
        // AVIF encoding dominates the build. Effort 3 (sharp's default is 4) is
        // about 3x faster and, for these photos, produces slightly smaller files.
        service: sharpImageService({ avif: { effort: 3 } }),
    },
    vite: {
        build: {
            // Emit every font as a file. Vite would inline small subsets as data:
            // URIs, which the CSP's font-src 'self' blocks.
            assetsInlineLimit: (filePath) => (filePath.endsWith(".woff2") ? false : undefined),
        },
    },
    security: {
        // Emits a Content-Security-Policy <meta> tag on every page, with hashes
        // for the scripts Astro renders. GitHub Pages can't set CSP headers.
        csp: {
            directives: [
                "default-src 'self'",
                "base-uri 'self'",
                "object-src 'none'",
                "img-src 'self' data: https://stefanbartos.goatcounter.com",
                "font-src 'self'",
                "connect-src 'self' https://api.web3forms.com https://stefanbartos.goatcounter.com",
                // The mapy.com embed redirects through Seznam hosts (login, cookie sync) before it loads.
                "frame-src https://www.youtube-nocookie.com https://mapy.com https://*.seznam.cz",
                "form-action https://api.web3forms.com",
                // Trusted Types: DOM XSS sinks (innerHTML, eval, script src…) only
                // accept Trusted Types objects, and no policy may create them. No
                // script on the site writes to a sink, so any such write is blocked.
                "require-trusted-types-for 'script'",
                "trusted-types 'none'",
            ],
            scriptDirective: {
                // Only the pinned GoatCounter script, not the whole host.
                resources: ["'self'", "https://gc.zgo.at/count.v4.js"],
                hashes: [themeInitHash],
            },
            // Code highlighting (Shiki) and responsive images use inline style
            // attributes, which hashes can't cover.
            styleDirective: {
                resources: ["'self'", "'unsafe-inline'"],
            },
        },
    },
    i18n: {
        defaultLocale: "sk",
        locales: ["sk", "en"],
        routing: { prefixDefaultLocale: false },
    },
});
