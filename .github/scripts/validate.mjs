// Repository validation: manifests, skill frontmatter, and Markdown links.
// Run from the repository root: `npm i --no-save yaml@2.6.1 && node .github/scripts/validate.mjs`.
import fs from "node:fs";
import path from "node:path";
import { parseDocument } from "yaml";

const root = process.cwd();
const errors = [];
const fail = (msg) => errors.push(msg);
const rel = (p) => path.relative(root, p) || ".";
const exists = (p) => fs.existsSync(path.resolve(root, p));

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === ".git" || e.name === "node_modules") return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}
const files = walk(root);

// 1. Required files.
const required = [
  "LICENSE", "NOTICE", "README.md", "docs/README.zh-CN.md", "skills.sh.json",
  ".claude-plugin/plugin.json", ".claude-plugin/marketplace.json",
  ".codex-plugin/plugin.json", ".antigravity-plugin/plugin.json",
  "read-frog.mcp.json", "mcp_config.json",
];
for (const f of required) if (!exists(f)) fail(`Missing required file: ${f}`);

// 2. Strict JSON and YAML parsing.
const json = {};
for (const f of files.filter((f) => f.endsWith(".json"))) {
  try { json[rel(f)] = JSON.parse(fs.readFileSync(f, "utf8")); }
  catch (e) { fail(`Invalid JSON in ${rel(f)}: ${e.message}`); }
}
function parseYaml(text, where) {
  const doc = parseDocument(text, { uniqueKeys: true, strict: true });
  for (const e of [...doc.errors, ...doc.warnings]) fail(`YAML ${where}: ${e.message}`);
  return doc.errors.length ? null : doc.toJS();
}
for (const f of files.filter((f) => /\.ya?ml$/.test(f))) parseYaml(fs.readFileSync(f, "utf8"), rel(f));

// 3. Manifest consistency and internal paths.
const NAME = "read-frog-study-skills";
const claude = json[".claude-plugin/plugin.json"] ?? {};
const market = json[".claude-plugin/marketplace.json"] ?? {};
const codex = json[".codex-plugin/plugin.json"] ?? {};
const agy = json[".antigravity-plugin/plugin.json"] ?? {};
const entry = (market.plugins ?? []).find((p) => p.name === NAME);
if (!entry) fail(`marketplace.json has no plugin named ${NAME}`);
const manifests = { claude, codex, agy, marketplaceEntry: entry ?? {} };
const version = claude.version;
for (const [k, m] of Object.entries(manifests)) {
  if (m.name !== NAME) fail(`${k}: name ${JSON.stringify(m.name)} !== ${NAME}`);
  if (m.version !== version) fail(`${k}: version ${m.version} !== ${version}`);
  if (m.license !== "Apache-2.0") fail(`${k}: license must be Apache-2.0`);
}
if (market.metadata?.version !== version) fail(`marketplace metadata.version !== ${version}`);
if (entry && !exists(entry.source)) fail(`marketplace source missing: ${entry.source}`);

const mcpUrls = new Set();
for (const [k, m] of Object.entries({ claude, codex })) {
  if (!m.skills || !fs.statSync(path.resolve(root, m.skills), { throwIfNoEntry: false })?.isDirectory())
    fail(`${k}: skills path missing: ${m.skills}`);
  const mcp = json[path.normalize(m.mcpServers ?? "")];
  if (!mcp?.mcpServers?.["read-frog"]?.url) fail(`${k}: mcpServers file lacks read-frog url: ${m.mcpServers}`);
  else mcpUrls.add(mcp.mcpServers["read-frog"].url);
}
const agyUrl = json["mcp_config.json"]?.mcpServers?.["read-frog"]?.serverUrl;
if (!agyUrl) fail("mcp_config.json lacks mcpServers.read-frog.serverUrl");
else mcpUrls.add(agyUrl);
if (mcpUrls.size > 1) fail(`MCP URLs differ: ${[...mcpUrls].join(", ")}`);

// 4. Skills: frontmatter and size.
const skillDirs = fs.readdirSync(path.join(root, "skills"), { withFileTypes: true })
  .filter((d) => d.isDirectory()).map((d) => d.name);
if (skillDirs.length === 0) fail("No skills under skills/");
const ALLOWED_KEYS = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]);
for (const dir of skillDirs) {
  const file = path.join(root, "skills", dir, "SKILL.md");
  if (!fs.existsSync(file)) { fail(`Missing skills/${dir}/SKILL.md`); continue; }
  const text = fs.readFileSync(file, "utf8");
  const lines = text.trimEnd().split(/\r?\n/).length;
  if (lines > 200) fail(`${rel(file)}: ${lines} lines > 200`);
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!fm) { fail(`${rel(file)}: no frontmatter`); continue; }
  const data = parseYaml(fm[1], `${rel(file)} frontmatter`);
  if (!data) continue;
  for (const key of Object.keys(data)) if (!ALLOWED_KEYS.has(key)) fail(`${rel(file)}: unknown key ${key}`);
  if (data.name !== dir) fail(`${rel(file)}: name ${JSON.stringify(data.name)} !== directory ${dir}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name ?? "") || data.name.length > 64) fail(`${rel(file)}: invalid name`);
  const desc = typeof data.description === "string" ? data.description.trim() : "";
  if (!desc || desc.length > 1024 || /[<>]/.test(desc)) fail(`${rel(file)}: description must be 1–1024 chars without < or >`);
}
const grouped = new Set((json["skills.sh.json"]?.groupings ?? []).flatMap((g) => g.skills));
for (const s of grouped) if (!skillDirs.includes(s)) fail(`skills.sh.json references unknown skill ${s}`);
for (const s of skillDirs) if (!grouped.has(s)) fail(`skills.sh.json does not group skill ${s}`);

// 5. Markdown links: targets exist, anchors exist, skills stay self-contained.
const stripFences = (t) => t.replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1/gm, "");
const slug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
const anchorsOf = (file) => new Set(
  stripFences(fs.readFileSync(file, "utf8"))
    .split(/\r?\n/).filter((l) => /^#{1,6}\s/.test(l)).map((l) => slug(l.replace(/^#+\s/, ""))),
);
const mdFiles = files.filter((f) => f.endsWith(".md"));
for (const file of mdFiles) {
  const body = stripFences(fs.readFileSync(file, "utf8")).replace(/`[^`\n]*`/g, "");
  const skillRoot = rel(file).match(/^skills\/[^/]+/)?.[0];
  for (const [, raw] of body.matchAll(/!?\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) continue;
    const [target, anchor] = raw.split("#");
    const resolved = target ? path.resolve(path.dirname(file), target) : file;
    if (!fs.existsSync(resolved)) { fail(`Broken link in ${rel(file)}: ${raw}`); continue; }
    if (skillRoot && !rel(resolved).startsWith(`${skillRoot}/`))
      fail(`${rel(file)} links outside its skill (${raw}); skills must be installable alone`);
    if (anchor && resolved.endsWith(".md") && !anchorsOf(resolved).has(anchor))
      fail(`Broken anchor in ${rel(file)}: ${raw}`);
  }
}

if (errors.length) {
  console.error(`Validation failed:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(`OK: ${Object.keys(json).length} JSON, ${skillDirs.length} skills, ${mdFiles.length} Markdown files.`);
