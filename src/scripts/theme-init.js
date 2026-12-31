// Apply a saved light/dark override before first paint (see ThemeToggle.astro).
// Rendered inline by BaseHead.astro, right after <meta name="color-scheme">, which
// global.css maps to the CSS color-scheme property. astro.config.mjs hashes this
// file for the CSP.
try {
    const theme = localStorage.getItem("theme");
    if (theme === "light" || theme === "dark") {
        document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
    }
} catch {
    // Storage blocked (private mode etc.): keep the system theme.
}
