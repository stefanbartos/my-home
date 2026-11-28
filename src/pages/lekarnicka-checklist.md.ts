import type { APIRoute } from "astro";
import { url } from "../i18n/ui";
import { toChecklist } from "../utils/checklist";
import source from "./lekarnicka.mdx?raw";

/** Downloadable Markdown checklist built from the outdoor first-aid kit page. */
export const GET: APIRoute = ({ site }) => {
    const pageUrl = new URL(url("/lekarnicka/"), site);
    const body = toChecklist(
        "Outdoorová lekárnička – checklist",
        pageUrl.href,
        source,
        "Podrobnosti ku každej položke:",
    );
    return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
