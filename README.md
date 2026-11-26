# Read Frog Study Skills

[![English][english-shield]](./README.md) [![简体中文][chinese-shield]](./docs/README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./docs/README.zh-TW.md) [![日本語][japanese-shield]](./docs/README.ja.md) [![한국어][korean-shield]](./docs/README.ko.md)

Agent skills and a multi-host plugin for **course planning**, **Socratic study sessions**, **atomic flashcards**, and **FSRS-aware weak-point review**, powered by [Read Frog MCP](https://readfrog.app/mcp). Works with Claude Code, OpenAI Codex, Google Antigravity, and any agent that loads open-standard `SKILL.md` skills.

Understanding happens in your agent workspace. Long-term scheduling stays in Read Frog's FSRS-7 engine.

| Skill | Use when | Does |
| :- | :- | :- |
| [`study-plan`](./skills/study-plan/SKILL.md) | "I want to learn linear algebra", a syllabus or PDFs, an exam deadline | Discovery, 20–30% buffer feasibility check, P0/P1/P2 triage, Read Frog notebase + card template setup (with UI preview), `course.toml`, no-skip reminders |
| [`study-session`](./skills/study-session/SKILL.md) | Starting or resuming `current_lesson`, or capturing post-class notes | One question per turn, 4-level hints, adaptive pacing, anti-cheat interactive HTML, honest `mistakes/` logging, atomic flashcards |
| [`study-review`](./skills/study-review/SKILL.md) | After a lesson, next day, end of unit, before an exam | Read-only Read Frog diagnostics + `mistakes/`, isomorphic drills, minimal card fixes. **Never grades cards for you** |

## Installation

The repository is private: your Git credentials need access to `ishiko732/read-frog-study-skills`.

**skills.sh CLI** (skills only; connect the MCP server yourself, see below):

```bash
npx skills add ishiko732/read-frog-study-skills
```

**Claude Code** (skills + MCP):

```text
/plugin marketplace add ishiko732/read-frog-study-skills
/plugin install read-frog-study-skills@read-frog-study-skills
```

**OpenAI Codex** (skills + MCP):

```bash
codex plugin marketplace add ishiko732/read-frog-study-skills
codex plugin add read-frog-study-skills@read-frog-study-skills
```

**Google Antigravity** (skills + MCP from [`mcp_config.json`](./mcp_config.json)):

```bash
git clone https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

Manual MCP entry for other clients: `https://api.readfrog.app/api/mcp` over Streamable HTTP. Antigravity's `mcp_config.json` uses `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }`.

## Read Frog MCP Setup

OAuth 2.1, no API keys. The first tool call opens Read Frog's consent screen, which has five groups: `account`, `notebases`, `notes`, `card_templates`, `study`. Manage grants at [readfrog.app/mcp](https://readfrog.app/mcp).

Recommended grant:

- **Read** `notebases`, `notes`, `card_templates`, `study`. `list_cards` / `get_card` need both `notes:read` and `study:read`.
- **Write** `notes` for flashcards; `notebases` and `card_templates` during setup.
- **Optional**: `study:write` only for changes you confirm: daily limits (`update_study_settings`), suspending or burying cards, or putting a log notebase to sleep (`set_notebase_sleep`). Ratings are never written: the skills never call `record_review`. `account` only if you want `whoami`.

Free accounts get 10 MCP tool calls per day (Pro 50); the skills keep calls to a minimum.

## Course Workspace

```text
my-study-hub/
├── profile.md            # learner profile (the current conversation wins on conflict)
├── SOUL.md               # optional tutor persona (default: gentle companion)
└── linear-algebra/
    ├── course.toml       # syllabus, current_lesson, providers, Read Frog field IDs
    ├── graph.json        # lightweight concept dependency graph (requires / confused_with)
    ├── materials/        # textbooks, slides, papers, past exams
    ├── notes/            # lesson recaps + readfrog-pending.md (cards awaiting sync)
    ├── mistakes/         # active / resolved weak points
    ├── interactives/     # self-contained HTML widgets (<lesson>-<topic>.html)
    └── experiments/      # optional code-lab skeletons for papers and algorithms
```

A single-course folder puts the same files at its root.

## Guardrails

- **Thin skills**: each `SKILL.md` stays under 200 lines; details load on demand from `references/`. Each skill installs alone with no cross-skill links; `study-plan` defines the shared workspace format.
- **Persona**: follows your `SOUL.md`, otherwise a [warm, patient default](./skills/study-session/references/tutor-persona.md) that affirms sound reasoning first and never mistakes ASCII math or typing friction for confusion.
- **No snowballing**: reminders always resume `current_lesson` (or its `checkpoint`) and never skip ahead on their own. After the last lesson, the course enters a low-cadence consolidation phase before you decide to stop them.
- **Prerequisite tracing**: `graph.json` records `requires` / `confused_with` edges between concepts, and sessions and reviews trace 1–2 hops upstream before drilling `mistakes/` or high-lapse cards. A gap outside the syllabus becomes an `external` node: small gaps get a 2–5 minute patch, large ones an offer of a prerequisite lesson or a separate course.
- **Web checks**: web search runs by default (asking only when the host requires permission; silent local fallback if offline) to check edition errata, trace translations back to the original wording in your target language, and find a paper's closest related work and official code.
- **Anti-cheat practice**: exploratory widgets react locally; practice widgets and code-lab skeletons (`experiments/`) never embed answers or grading, and learners send responses back to the agent.
- **Atomic cards & golden template**: a 7-column schema with a standalone `Source` column, a responsive HTML+Liquid template (a `Rubric: ` / `判分要点：` self-grading box, `<details>`, `--rf-*` theme tokens, 44px tap targets), and `\(...\)` / `\[...\]` math.
- **Clean FSRS data**: review data is read-only; ratings happen only in Read Frog. Deleting notes or templates, changing cloze numbers, and suspend, bury, sleep, or settings changes all require your confirmation.
- **Git**: course files are staged with `git add`; nothing is pushed without your permission.

## Repository Layout

```text
read-frog-study-skills/
├── skills/                       # single source of truth
│   ├── study-plan/      (SKILL.md + references/: course-toml-schema, readfrog-notebase-setup, schedule-providers)
│   ├── study-session/   (SKILL.md + references/: flashcard-guide, interactive-visuals, storage-providers, tutor-persona)
│   └── study-review/    (SKILL.md)
├── .claude-plugin/               # Claude Code plugin + marketplace
├── .codex-plugin/                # Codex plugin
├── .antigravity-plugin/          # Antigravity plugin
├── read-frog.mcp.json            # MCP server for Claude Code and Codex
├── mcp_config.json               # MCP server for Antigravity
├── skills.sh.json                # skills.sh grouping
├── .github/                      # CI validation (scripts/validate.ts)
├── docs/                         # README.zh-CN.md, README.zh-TW.md, README.ja.md, README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

Validate locally: `mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts`.

## License

[Apache License 2.0](./LICENSE). Copyright 2026 ishiko.

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
