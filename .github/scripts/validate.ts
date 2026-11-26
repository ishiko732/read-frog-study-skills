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

const NAME = "read-frog-study-skills";
const CLAUDE = ".claude-plugin/plugin.json";
const MARKET = ".claude-plugin/marketplace.json";
const CODEX = ".codex-plugin/plugin.json";
const AGY = ".antigravity-plugin/plugin.json";
const CURSOR = ".cursor-plugin/plugin.json";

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
	CLAUDE,
	MARKET,
	CODEX,
	AGY,
	CURSOR,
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

// 3. Manifest consistency and internal paths. Errors name the file and field.
const claude = asRecord(json[CLAUDE]);
const market = asRecord(json[MARKET]);
const codex = asRecord(json[CODEX]);
const agy = asRecord(json[AGY]);
const cursor = asRecord(json[CURSOR]);
const marketPlugins = Array.isArray(market.plugins)
	? market.plugins.filter(isRecord)
	: [];
const entry = marketPlugins.find((p) => p.name === NAME);
const ENTRY = `${MARKET} plugins[name=${NAME}]`;
if (!entry) {
	fail(`${MARKET}: plugins[] needs an entry named "${NAME}" with source "./"`);
}

const manifests: Record<string, JsonObject> = {
	[CLAUDE]: claude,
	[CODEX]: codex,
	[AGY]: agy,
	[CURSOR]: cursor,
	[ENTRY]: entry ?? {},
};
const version = claude.version;
for (const [file, m] of Object.entries(manifests)) {
	if (m.name !== NAME) {
		fail(`${file}: name must be "${NAME}", got ${JSON.stringify(m.name)}`);
	}
	if (m.version !== version) {
		fail(
			`${file}: version must match ${CLAUDE} (${String(version)}), got ${JSON.stringify(m.version)}`,
		);
	}
	if (m.license !== "Apache-2.0") {
		fail(
			`${file}: license must be "Apache-2.0", got ${JSON.stringify(m.license)}`,
		);
	}
}

const marketMetadata = asRecord(market.metadata);
if (marketMetadata.version !== version) {
	fail(
		`${MARKET}: metadata.version must match ${CLAUDE} (${String(version)}), got ${JSON.stringify(marketMetadata.version)}`,
	);
}
const entrySource = asString(entry?.source);
if (entry && (!entrySource || !exists(entrySource))) {
	fail(
		`${ENTRY}: source must be an existing path such as "./", got ${JSON.stringify(entry.source)}`,
	);
}

// Cursor rejects keys outside its manifest schema (additionalProperties:
// false), so fields copied from the other manifests, such as icon or
// author.url, break it. Source:
// https://github.com/cursor/plugins/blob/main/schemas/plugin.schema.json
const CURSOR_KEYS = new Set<string>([
	"name",
	"displayName",
	"description",
	"version",
	"minClientVersions",
	"author",
	"publisher",
	"homepage",
	"repository",
	"license",
	"logo",
	"keywords",
	"category",
	"tags",
	"commands",
	"agents",
	"skills",
	"rules",
	"hooks",
	"variables",
	"mcpServers",
]);
for (const key of Object.keys(cursor)) {
	if (!CURSOR_KEYS.has(key)) {
		fail(
			`${CURSOR}: remove "${key}"; Cursor allows only ${[...CURSOR_KEYS].join(", ")}`,
		);
	}
}
const cursorAuthor = asRecord(cursor.author);
for (const key of Object.keys(cursorAuthor)) {
	if (key !== "name" && key !== "email") {
		fail(
			`${CURSOR}: remove author.${key}; Cursor's author allows only name and email`,
		);
	}
}
for (const [field, value] of Object.entries({
	displayName: cursor.displayName,
	description: cursor.description,
	"author.name": cursorAuthor.name,
	logo: cursor.logo,
})) {
	if (!asString(value)) {
		fail(`${CURSOR}: ${field} must be a non-empty string`);
	}
}

// Claude, Codex, and Cursor load skills/ and read-frog.mcp.json (url);
// Antigravity reads mcp_config.json (serverUrl). All must name one MCP URL.
const readFrogMcp = (file: string): JsonObject =>
	asRecord(asRecord(asRecord(json[file]).mcpServers)["read-frog"]);
const mcpUrls = new Map<string, string>();
const hostManifests: Record<string, JsonObject> = {
	[CLAUDE]: claude,
	[CODEX]: codex,
	[CURSOR]: cursor,
};
for (const [file, m] of Object.entries(hostManifests)) {
	const skillsPath = asString(m.skills);
	if (
		!skillsPath ||
		!fs
			.statSync(path.resolve(root, skillsPath), { throwIfNoEntry: false })
			?.isDirectory()
	) {
		fail(
			`${file}: skills must name an existing directory such as "./skills/", got ${JSON.stringify(m.skills)}`,
		);
	}
	const mcpFile = path.normalize(asString(m.mcpServers) ?? "");
	const mcpUrl = asString(readFrogMcp(mcpFile).url);
	if (!mcpUrl) {
		fail(
			`${file}: mcpServers must name a JSON file with mcpServers.read-frog.url, such as "./read-frog.mcp.json", got ${JSON.stringify(m.mcpServers)}`,
		);
	} else {
		mcpUrls.set(mcpFile, mcpUrl);
	}
}

const agyUrl = asString(readFrogMcp("mcp_config.json").serverUrl);
if (!agyUrl) {
	fail("mcp_config.json: set mcpServers.read-frog.serverUrl to the MCP URL");
} else {
	mcpUrls.set("mcp_config.json", agyUrl);
}
if (new Set(mcpUrls.values()).size > 1) {
	fail(
		`MCP URLs differ; use one URL in every file: ${[...mcpUrls].map(([f, u]) => `${f}=${u}`).join(", ")}`,
	);
}

// Every declared icon must be a file inside the repository.
const codexUi = asRecord(codex.interface);
const icons: Record<string, unknown> = {
	[`${CLAUDE}: icon`]: claude.icon,
	[`${AGY}: logo`]: agy.logo,
	[`${CURSOR}: logo`]: cursor.logo,
	[`${CODEX}: interface.composerIcon`]: codexUi.composerIcon,
	[`${CODEX}: interface.logo`]: codexUi.logo,
	[`${CODEX}: interface.logoDark`]: codexUi.logoDark,
};
for (const [field, value] of Object.entries(icons)) {
	if (value === undefined) continue;
	const iconPath = asString(value);
	if (!iconPath || !isRepoFile(iconPath)) {
		fail(
			`${field} must be a file inside the repository, such as "assets/icon.png", got ${JSON.stringify(value)}`,
		);
	}
}

// 4. Skills: frontmatter and size.
const skillDirs: string[] = fs
	.readdirSync(path.join(root, "skills"), { withFileTypes: true })
	.filter((d) => d.isDirectory())
	.map((d) => d.name);
if (skillDirs.length === 0) fail("skills/: add at least one skill directory");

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
		fail(`skills/${dir}/: add a SKILL.md or remove the directory`);
		continue;
	}
	const text = fs.readFileSync(file, "utf8");
	const lines = text.trimEnd().split(/\r?\n/).length;
	if (lines > 200) {
		fail(
			`${rel(file)}: ${lines} lines; keep it within 200 and move detail to references/`,
		);
	}
	const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
	if (!fm) {
		fail(
			`${rel(file)}: start the file with --- YAML frontmatter --- (name, description)`,
		);
		continue;
	}
	const parsed = parseYaml(fm[1], `${rel(file)} frontmatter`);
	if (!parsed) continue;
	if (!isRecord(parsed)) {
		fail(`${rel(file)}: frontmatter must be a key: value mapping`);
		continue;
	}
	for (const key of Object.keys(parsed)) {
		if (!ALLOWED_KEYS.has(key)) {
			fail(
				`${rel(file)}: remove frontmatter key "${key}"; allowed: ${[...ALLOWED_KEYS].join(", ")}`,
			);
		}
	}
	if (parsed.name !== dir) {
		fail(
			`${rel(file)}: name must equal its directory "${dir}", got ${JSON.stringify(parsed.name)}`,
		);
	}
	const skillName = asString(parsed.name) ?? "";
	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skillName) || skillName.length > 64) {
		fail(
			`${rel(file)}: name must be kebab-case (a-z, 0-9, -), at most 64 chars`,
		);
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
		fail(
			`skills.sh.json: groupings[].skills lists "${s}", but skills/${s}/ does not exist`,
		);
	}
}
for (const s of skillDirs) {
	if (!grouped.has(s)) {
		fail(`skills.sh.json: add "${s}" to a groupings[].skills list`);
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
