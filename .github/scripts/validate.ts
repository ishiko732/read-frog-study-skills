// Repository validation: manifests, icons, skill frontmatter, and Markdown links/images.
// Run from the repository root:
//   mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

interface YamlDiagnostic {
	message: string;
}

interface YamlDocument {
	errors: YamlDiagnostic[];
	warnings: YamlDiagnostic[];
	toJS(): unknown;
}

interface YamlModule {
	parseDocument(
		text: string,
		options: { uniqueKeys: boolean; strict: boolean },
	): YamlDocument;
}

type JsonObject = Record<string, unknown>;

const require = createRequire(import.meta.url);
const { parseDocument } = require("yaml") as YamlModule;

const root: string = process.cwd();
const errors: string[] = [];
const fail = (msg: string): void => {
	errors.push(msg);
};
const rel = (p: string): string => path.relative(root, p) || ".";
const exists = (p: string): boolean => fs.existsSync(path.resolve(root, p));
const isRepoFile = (p: string): boolean => {
	const resolved = path.resolve(root, p);
	const relative = path.relative(root, resolved);
	if (relative.split(path.sep)[0] === ".." || path.isAbsolute(relative)) {
		return false;
	}
	return fs.statSync(resolved, { throwIfNoEntry: false })?.isFile() === true;
};

const isRecord = (value: unknown): value is JsonObject =>
	typeof value === "object" && value !== null && !Array.isArray(value);

const asRecord = (value: unknown): JsonObject => (isRecord(value) ? value : {});

const asString = (value: unknown): string | undefined =>
	typeof value === "string" ? value : undefined;

function walk(dir: string): string[] {
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		if (entry.name === ".git" || entry.name === "node_modules") return [];
		const full = path.join(dir, entry.name);
		return entry.isDirectory() ? walk(full) : [full];
	});
}

const files: string[] = walk(root);

// 1. Required files.
const required: readonly string[] = [
	"LICENSE",
	"NOTICE",
	"README.md",
	"docs/README.zh-CN.md",
	"docs/README.zh-TW.md",
	"docs/README.ja.md",
	"docs/README.ko.md",
	"skills.sh.json",
	".claude-plugin/plugin.json",
	".claude-plugin/marketplace.json",
	".codex-plugin/plugin.json",
	".antigravity-plugin/plugin.json",
	"read-frog.mcp.json",
	"mcp_config.json",
];
for (const f of required) {
	if (!exists(f)) fail(`Missing required file: ${f}`);
}

// 2. Strict JSON and YAML parsing.
const json: Record<string, unknown> = {};
for (const f of files.filter((filePath) => filePath.endsWith(".json"))) {
	try {
		json[rel(f)] = JSON.parse(fs.readFileSync(f, "utf8")) as unknown;
	} catch (err: unknown) {
		const message = err instanceof Error ? err.message : String(err);
		fail(`Invalid JSON in ${rel(f)}: ${message}`);
	}
}

function parseYaml(text: string, where: string): unknown {
	const doc = parseDocument(text, { uniqueKeys: true, strict: true });
	for (const diag of [...doc.errors, ...doc.warnings]) {
		fail(`YAML ${where}: ${diag.message}`);
	}
	return doc.errors.length ? null : doc.toJS();
}

for (const f of files.filter((filePath) => /\.ya?ml$/.test(filePath))) {
	parseYaml(fs.readFileSync(f, "utf8"), rel(f));
}

// 3. Manifest consistency and internal paths.
const NAME = "read-frog-study-skills";
const claude = asRecord(json[".claude-plugin/plugin.json"]);
const market = asRecord(json[".claude-plugin/marketplace.json"]);
const codex = asRecord(json[".codex-plugin/plugin.json"]);
const agy = asRecord(json[".antigravity-plugin/plugin.json"]);
const marketPlugins = Array.isArray(market.plugins)
	? market.plugins.filter(isRecord)
	: [];
const entry = marketPlugins.find((p) => p.name === NAME);
if (!entry) fail(`marketplace.json has no plugin named ${NAME}`);

const manifests: Record<string, JsonObject> = {
	claude,
	codex,
	agy,
	marketplaceEntry: entry ?? {},
};
const version = claude.version;
for (const [k, m] of Object.entries(manifests)) {
	if (m.name !== NAME) {
		fail(`${k}: name ${JSON.stringify(m.name)} !== ${NAME}`);
	}
	if (m.version !== version) {
		fail(`${k}: version ${String(m.version)} !== ${String(version)}`);
	}
	if (m.license !== "Apache-2.0") {
		fail(`${k}: license must be Apache-2.0`);
	}
}

const marketMetadata = asRecord(market.metadata);
if (marketMetadata.version !== version) {
	fail(`marketplace metadata.version !== ${String(version)}`);
}
const entrySource = asString(entry?.source);
if (entry && (!entrySource || !exists(entrySource))) {
	fail(`marketplace source missing: ${String(entry.source)}`);
}

const mcpUrls = new Set<string>();
const hostManifests: Record<string, JsonObject> = { claude, codex };
for (const [k, m] of Object.entries(hostManifests)) {
	const skillsPath = asString(m.skills);
	if (
		!skillsPath ||
		!fs
			.statSync(path.resolve(root, skillsPath), { throwIfNoEntry: false })
			?.isDirectory()
	) {
		fail(`${k}: skills path missing: ${String(m.skills)}`);
	}
	const mcpServersPath = asString(m.mcpServers) ?? "";
	const mcp = asRecord(json[path.normalize(mcpServersPath)]);
	const mcpServers = asRecord(mcp.mcpServers);
	const readFrogMcp = asRecord(mcpServers["read-frog"]);
	const mcpUrl = asString(readFrogMcp.url);
	if (!mcpUrl) {
		fail(`${k}: mcpServers file lacks read-frog url: ${String(m.mcpServers)}`);
	} else {
		mcpUrls.add(mcpUrl);
	}
}

const agyMcpConfig = asRecord(json["mcp_config.json"]);
const agyMcpServers = asRecord(agyMcpConfig.mcpServers);
const agyReadFrog = asRecord(agyMcpServers["read-frog"]);
const agyUrl = asString(agyReadFrog.serverUrl);
if (!agyUrl) {
	fail("mcp_config.json lacks mcpServers.read-frog.serverUrl");
} else {
	mcpUrls.add(agyUrl);
}
if (mcpUrls.size > 1) {
	fail(`MCP URLs differ: ${[...mcpUrls].join(", ")}`);
}

// Every declared icon must be a file inside the repository.
const codexUi = asRecord(codex.interface);
const icons: Record<string, unknown> = {
	"claude: icon": claude.icon,
	"agy: logo": agy.logo,
	"codex: interface.composerIcon": codexUi.composerIcon,
	"codex: interface.logo": codexUi.logo,
	"codex: interface.logoDark": codexUi.logoDark,
};
for (const [field, value] of Object.entries(icons)) {
	if (value === undefined) continue;
	const iconPath = asString(value);
	if (!iconPath || !isRepoFile(iconPath)) {
		fail(`${field} file missing: ${String(value)}`);
	}
}

// 4. Skills: frontmatter and size.
const skillDirs: string[] = fs
	.readdirSync(path.join(root, "skills"), { withFileTypes: true })
	.filter((d) => d.isDirectory())
	.map((d) => d.name);
if (skillDirs.length === 0) fail("No skills under skills/");

const ALLOWED_KEYS = new Set<string>([
	"name",
	"description",
	"license",
	"compatibility",
	"metadata",
	"allowed-tools",
]);

for (const dir of skillDirs) {
	const file = path.join(root, "skills", dir, "SKILL.md");
	if (!fs.existsSync(file)) {
		fail(`Missing skills/${dir}/SKILL.md`);
		continue;
	}
	const text = fs.readFileSync(file, "utf8");
	const lines = text.trimEnd().split(/\r?\n/).length;
	if (lines > 200) fail(`${rel(file)}: ${lines} lines > 200`);
	const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
	if (!fm) {
		fail(`${rel(file)}: no frontmatter`);
		continue;
	}
	const parsed = parseYaml(fm[1], `${rel(file)} frontmatter`);
	if (!parsed) continue;
	if (!isRecord(parsed)) {
		fail(`${rel(file)}: frontmatter must be a mapping`);
		continue;
	}
	for (const key of Object.keys(parsed)) {
		if (!ALLOWED_KEYS.has(key)) fail(`${rel(file)}: unknown key ${key}`);
	}
	if (parsed.name !== dir) {
		fail(
			`${rel(file)}: name ${JSON.stringify(parsed.name)} !== directory ${dir}`,
		);
	}
	const skillName = asString(parsed.name) ?? "";
	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skillName) || skillName.length > 64) {
		fail(`${rel(file)}: invalid name`);
	}
	const desc = asString(parsed.description)?.trim() ?? "";
	if (!desc || desc.length > 1024 || /[<>]/.test(desc)) {
		fail(`${rel(file)}: description must be 1–1024 chars without < or >`);
	}
}

const skillsSh = asRecord(json["skills.sh.json"]);
const groupings = Array.isArray(skillsSh.groupings)
	? skillsSh.groupings.filter(isRecord)
	: [];
const grouped = new Set<string>(
	groupings.flatMap((g) =>
		Array.isArray(g.skills)
			? g.skills.filter((s): s is string => typeof s === "string")
			: [],
	),
);
for (const s of grouped) {
	if (!skillDirs.includes(s)) {
		fail(`skills.sh.json references unknown skill ${s}`);
	}
}
for (const s of skillDirs) {
	if (!grouped.has(s)) {
		fail(`skills.sh.json does not group skill ${s}`);
	}
}

// 5. Markdown links: targets exist, anchors exist, skills stay self-contained.
const stripFences = (t: string): string =>
	t.replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1/gm, "");
const slug = (h: string): string =>
	h
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s_-]/gu, "")
		.replace(/\s/g, "-");
const anchorsOf = (file: string): Set<string> =>
	new Set(
		stripFences(fs.readFileSync(file, "utf8"))
			.split(/\r?\n/)
			.filter((l) => /^#{1,6}\s/.test(l))
			.map((l) => slug(l.replace(/^#+\s/, ""))),
	);

const mdFiles: string[] = files.filter((filePath) => filePath.endsWith(".md"));
for (const file of mdFiles) {
	const body = stripFences(fs.readFileSync(file, "utf8")).replace(
		/`[^`\n]*`/g,
		"",
	);
	const skillRoot = rel(file).match(/^skills\/[^/]+/)?.[0];
	// Match on "](target)" so badge links like [![x][y]](target) are checked
	// too, plus HTML <img src="target">.
	const targets = [
		...body.matchAll(/\]\(([^)\s]+)[^)]*\)/g),
		...body.matchAll(
			/<img\b[^>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/gi,
		),
	].map((match) => match[1] ?? match[2] ?? match[3] ?? "");
	for (const raw of targets) {
		if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) continue;
		const [pathPart = "", anchor] = raw.split("#");
		const target = pathPart.split("?")[0];
		const resolved = target ? path.resolve(path.dirname(file), target) : file;
		if (!raw || !fs.existsSync(resolved)) {
			fail(`Broken link in ${rel(file)}: ${raw}`);
			continue;
		}
		if (skillRoot && !rel(resolved).startsWith(`${skillRoot}/`)) {
			fail(
				`${rel(file)} links outside its skill (${raw}); skills must be installable alone`,
			);
		}
		if (
			anchor &&
			resolved.endsWith(".md") &&
			!anchorsOf(resolved).has(anchor)
		) {
			fail(`Broken anchor in ${rel(file)}: ${raw}`);
		}
	}
}

if (errors.length) {
	console.error(
		`Validation failed:\n${errors.map((e) => `  - ${e}`).join("\n")}`,
	);
	process.exit(1);
}
console.log(
	`OK: ${Object.keys(json).length} JSON, ${skillDirs.length} skills, ${mdFiles.length} Markdown files.`,
);
