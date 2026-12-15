/**
 * Checks that Dependabot updates peer dependencies together.
 *
 * When a direct dependency declares another direct dependency as a peer
 * (optional peers included), both must be in the same group of the npm entry
 * in .github/dependabot.yml. Otherwise Dependabot can bump one of them alone,
 * the versions stop matching and `npm install` fails with ERESOLVE, as when
 * @astrojs/compiler-rs went to 0.6 without oxfmt (#159).
 *
 * Whether the installed versions satisfy the peer ranges is checked by
 * `npm ls --all`, which runs before this script in `npm run check:deps`.
 *
 * Usage: npm run check:deps
 */
import { readFile } from "node:fs/promises";
import { parse } from "yaml";

interface PackageJson {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
}

interface DependabotGroup {
    patterns?: string[];
    "exclude-patterns"?: string[];
}

interface DependabotConfig {
    updates: {
        "package-ecosystem": string;
        directory?: string;
        groups?: Record<string, DependabotGroup>;
    }[];
}

const CONFIG = ".github/dependabot.yml";

async function readJson(file: string): Promise<PackageJson> {
    return JSON.parse(await readFile(file, "utf8")) as PackageJson;
}

/** Dependabot patterns match the whole name, `*` stands for any characters. */
function matches(pattern: string, name: string): boolean {
    const escaped = pattern.replaceAll(/[.+?^${}()|[\]\\]/gu, String.raw`\$&`);
    return new RegExp(`^${escaped.replaceAll("*", ".*")}$`, "u").test(name);
}

const root = await readJson("package.json");
const direct = new Set(Object.keys({ ...root.dependencies, ...root.devDependencies }).toSorted());

const config = parse(await readFile(CONFIG, "utf8")) as DependabotConfig;
const npm = config.updates.find(
    (entry) => entry["package-ecosystem"] === "npm" && (entry.directory ?? "/") === "/",
);
if (npm === undefined) {
    throw new Error(`${CONFIG} has no npm entry for directory "/"`);
}
const groups = Object.entries(npm.groups ?? {});

/** The group Dependabot puts a dependency in: the first one that matches. */
function groupOf(name: string): string | undefined {
    return groups.find(
        ([, group]) =>
            (group.patterns ?? []).some((pattern) => matches(pattern, name)) &&
            !(group["exclude-patterns"] ?? []).some((pattern) => matches(pattern, name)),
    )?.[0];
}

const pairs = await Promise.all(
    [...direct].map(async (name) => {
        const { peerDependencies } = await readJson(`node_modules/${name}/package.json`);
        return Object.keys(peerDependencies ?? {})
            .filter((peer) => direct.has(peer))
            .map((peer) => ({ name, peer }));
    }),
);

let failures = 0;
for (const { name, peer } of pairs.flat()) {
    const group = groupOf(name);
    const peerGroup = groupOf(peer);
    if (group !== undefined && group === peerGroup) {
        process.stdout.write(`ok    ${name} -> ${peer} (group "${group}")\n`);
    } else {
        failures += 1;
        process.stdout.write(
            `::error file=${CONFIG},title=Dependabot group::${name} has ${peer} as a peer dependency, but they are in ${group ?? "no group"} and ${peerGroup ?? "no group"}. Put both in the same group in ${CONFIG}.\n`,
        );
    }
}

if (failures > 0) {
    process.exitCode = 1;
} else {
    process.stdout.write("All peer dependencies are in the same Dependabot group.\n");
}
