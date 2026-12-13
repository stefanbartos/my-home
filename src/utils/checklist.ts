// A `## Section` heading, or the bold lead sentence of a top-level bullet.
const entryPattern = /^## (?<heading>.+)$|^- \*\*(?<item>.+?)\*\*/gmu;

function toChecklistLine({ groups }: RegExpExecArray) {
    return groups?.heading ? `\n## ${groups.heading}\n` : `- [ ] ${groups?.item}`;
}

/**
 * Markdown page → Markdown checklist. Every `## Section` heading is kept and
 * every top-level bullet that starts with a bold sentence (`- **…**`) becomes
 * a `- [ ]` task with that sentence. Everything else is dropped. `sourceLabel`
 * introduces the link to the source page, in the page's language.
 */
export function toChecklist(
    title: string,
    sourceUrl: string,
    markdown: string,
    sourceLabel = "Details and examples for every item:",
) {
    const entries = [...markdown.matchAll(entryPattern)].map((match) => toChecklistLine(match));
    const lines = [`# ${title}`, "", `${sourceLabel} ${sourceUrl}`, ...entries];
    return `${lines.join("\n")}\n`;
}
