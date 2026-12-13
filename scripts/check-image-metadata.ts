/**
 * Metadata check of the images in src/assets/images/.
 *
 * Photos straight from a phone or camera carry EXIF (device, date taken and
 * often GPS position), XMP and IPTC data. The site serves re-encoded copies,
 * but the originals are public in the repository, so they should be stripped
 * (see the add-photos skill). ICC colour profiles are fine: they only affect
 * colours.
 *
 * For now this only warns: it prints a GitHub Actions warning annotation per
 * image, lists them in a table on the run's summary page and always exits 0.
 *
 * Usage: npm run check:images
 */
import { appendFile, readdir } from "node:fs/promises";
import sharp from "sharp";

const DIR = "src/assets/images/";
const IMAGE = /\.(?:jpe?g|png|webp|avif|gif|tiff?)$/iu;

/** Which kinds of identifying metadata the image holds. */
async function metadataKinds(file: string): Promise<string[]> {
    const { exif, xmp, iptc } = await sharp(file).metadata();
    return Object.entries({ EXIF: exif, XMP: xmp, IPTC: iptc })
        .filter(([, data]) => data !== undefined)
        .map(([kind]) => kind);
}

const files = (await readdir(DIR)).filter((file) => IMAGE.test(file)).toSorted();
const found = await Promise.all(
    files.map(async (file) => ({
        file: `${DIR}${file}`,
        kinds: await metadataKinds(`${DIR}${file}`),
    })),
);
const withMetadata = found.filter(({ kinds }) => kinds.length > 0);

for (const { file, kinds } of withMetadata) {
    process.stdout.write(
        `::warning file=${file},title=Image metadata::${file} contains ${kinds.join(", ")} metadata. Strip it as in the add-photos skill.\n`,
    );
}
process.stdout.write(
    `Checked ${files.length} images, ${withMetadata.length} with EXIF, XMP or IPTC metadata.\n`,
);

// In GitHub Actions, also list the images in a table on the run's summary page.
const summary = process.env.GITHUB_STEP_SUMMARY;
if (summary !== undefined && withMetadata.length > 0) {
    const rows = withMetadata.map(({ file, kinds }) => `| \`${file}\` | ${kinds.join(", ")} |`);
    await appendFile(
        summary,
        [
            "### Image metadata",
            "",
            `${withMetadata.length} of ${files.length} images contain EXIF, XMP or IPTC metadata. Strip it as in the add-photos skill.`,
            "",
            "| Image | Metadata |",
            "| --- | --- |",
            ...rows,
            "",
        ].join("\n"),
    );
}
