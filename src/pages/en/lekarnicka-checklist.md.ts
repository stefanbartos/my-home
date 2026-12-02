import type { APIRoute } from "astro";
import { url } from "../../i18n/ui";
import { toChecklist } from "../../utils/checklist";
import source from "./lekarnicka.mdx?raw";

/** Downloadable Markdown checklist built from the English outdoor first-aid kit page. */
export const GET: APIRoute = ({ site }) => {
    const pageUrl = new URL(url("/en/lekarnicka/"), site);
    const body = toChecklist(
        "Outdoor First-Aid Kit – Checklist",
        pageUrl.href,
        source,
        "Details for every item:",
    );
    return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
