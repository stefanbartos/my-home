import type { APIRoute, GetStaticPaths } from "astro";
import type { Locale } from "../../i18n/ui";
import { getSearchDocuments } from "../../posts";

export const getStaticPaths = (() => [
    { params: { locale: "sk" } },
    { params: { locale: "en" } },
]) satisfies GetStaticPaths;

/** Search index data of one locale: the posts listed on its home page, as plain text. */
export const GET: APIRoute = ({ params }) => {
    const documents = getSearchDocuments(params.locale as Locale);
    return new Response(JSON.stringify(documents), {
        headers: { "Content-Type": "application/json; charset=utf-8" },
    });
};
