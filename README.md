<div align="center">

<img src="./assets/icon.png" width="96" alt="Read Frog Study Skills" />

<h1>Read Frog Study Skills</h1>

<p>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-08C?style=flat" alt="License: Apache-2.0" /></a>
  <a href="https://readfrog.app/mcp"><img src="https://img.shields.io/badge/MCP-Read%20Frog-08C?style=flat" alt="MCP: Read Frog" /></a>
  <img src="https://img.shields.io/badge/FSRS--7-Spaced%20Repetition-08C?style=flat" alt="FSRS-7" />
  <img src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-08C?style=flat" alt="Agent Skills: SKILL.md" />
  <a href="https://m8ven.ai/mcp/ishiko732-read-frog-study-skills-censpx?s=readme"><img src="https://m8ven.ai/badge/mcp/ishiko732-read-frog-study-skills-censpx" alt="M8ven Score" /></a>
</p>

[![English][english-shield]](./README.md) [![简体中文][chinese-shield]](./docs/README.zh-CN.md) [![繁體中文][traditional-chinese-shield]](./docs/README.zh-TW.md) [![日本語][japanese-shield]](./docs/README.ja.md) [![한국어][korean-shield]](./docs/README.ko.md)

<h2>Study in your agent. Remember in Read Frog.</h2>

<p>
  Agent skills and a multi-host plugin for <strong>course planning</strong>, <strong>Socratic study sessions</strong>, <strong>atomic flashcards</strong>, and <strong>FSRS-aware weak-point review</strong>, powered by <a href="https://readfrog.app/mcp">Read Frog MCP</a>.<br />
  Understanding happens in your agent workspace. Long-term scheduling stays in Read Frog's FSRS-7 engine.
</p>

<h3><a href="#install"><ins>Install</ins></a> &nbsp;·&nbsp; <a href="#how-it-works"><ins>How it works →</ins></a></h3>

</div>

<p align="center">
  <a href="#install"><kbd>Claude Code</kbd></a> &nbsp;
  <a href="#install"><kbd>OpenAI Codex</kbd></a> &nbsp;
  <a href="#install"><kbd>Google Antigravity</kbd></a> &nbsp;
  <a href="#install"><kbd>Cursor</kbd></a> &nbsp;
  <a href="#install"><kbd>Orca</kbd></a> &nbsp;
  <a href="#install"><kbd>skills.sh</kbd></a> &nbsp;
  <kbd>+ any SKILL.md agent</kbd>
</p>

https://github.com/user-attachments/assets/94f1dd86-7b57-43cd-9a43-a9493beac4b4

---

## Features

<table>
<tr>
<td width="50%" valign="top">

### Plan & Triage

Discover goals and active daily study budgets (paced under a 4-hour sustained-focus cap; skipped for brief single-lesson topics), assess feasibility with a 20–30% review buffer, and triage syllabi into `P0` / `P1` / `P2` priorities with PDF page ranges. Web search runs by default (silent local fallback when offline) to verify edition errata, trace translations back to original texts, and locate related papers and official code.

</td>
<td width="50%" valign="top">

### Socratic Companion

Follows your `SOUL.md` or a [gentle, patient default persona](./skills/study-session/references/tutor-persona.md) that affirms sound reasoning before correcting. Sessions ask one check question per turn by default (allowing closed-book multi-item checks only to consolidate taught groups or run targeted drills), escalate 4-level hints one rung at a time, adapt pacing on misses or mastery (checking in to defer remaining content when active study time reaches your daily budget), and open with a 2-minute warm-up after gaps over 3 days.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Anti-Cheat Interactives & Code Labs

Route concepts by knowledge type to inline `<svg>` widgets in chat or zero-text AI scenes in `interactives/` (browser-opened HTML) with on-image label cards and `?` occlusion self-test—adding subject-gated audio only for language and listening goals (authentic `<audio>` recordings in browser-opened HTML when available, otherwise `window.speechSynthesis` speaker buttons). Practice widgets and `experiments/` code-lab skeletons never embed answers, hashes, or grading logic; learner responses always return to the agent for diagnosis.

</td>
<td width="50%" valign="top">

### Prerequisite Graph

Track `requires` and `confused_with` edges in `graph.json` and trace 1–2 hops upstream before drilling `mistakes/` or high-lapse cards. Out-of-syllabus gaps become `external` nodes: small ones get a 2–5 minute patch on the spot, while large ones offer a prerequisite lesson or a separate course.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Atomic Cards & Clean FSRS

Use a 7-column schema with a standalone `Source` column, a responsive HTML+Liquid golden template (`Rubric: ` / `判分要点：` callout, `<details>`, `--rf-*` tokens, 44px tap targets), and `\(...\)` / `\[...\]` math; when an `image` column exists, raw zero-text scene bases upload via `upload_media` for reusable `rf://media/<id>` image occlusion (`clozes[].region`). New flashcards preview as a candidate list for your confirmation or trimming by default (with an optional `auto_create_notes` opt-in in `course.toml`). Review data stays read-only by default—the agent never calls `record_review` unasked, and on explicit request submits only your confirmed per-card ratings (front-first in HTML or chat, or a confirmation list if you already supplied every rating). Destructive or state edits always require confirmation.

</td>
<td width="50%" valign="top">

### No-Snowball Reminders & Local-First

Reminders always resume `current_lesson` (or its `checkpoint`) and never skip ahead. Courses transition cleanly through `learning → consolidating → completed`, creating local files lazily on first write, staging changes with `git add` (never pushed unasked), and queuing approved unsynced flashcards in `notes/readfrog-pending.md` when offline.

</td>
</tr>
</table>

---

## How it works

Each skill stays under 200 lines in `SKILL.md` with on-demand `references/`, installs independently with zero cross-skill links, and shares a single plain-file workspace format.

| Skill | Use when | Does |
| :- | :- | :- |
| [`study-plan`](./skills/study-plan/SKILL.md) | "I want to prep for JLPT N2", "I want to learn linear algebra", a syllabus or PDFs, an exam deadline | Discovery + active daily study budget (`< 4h` focus cap), 20–30% buffer feasibility check, `P0`/`P1`/`P2` triage, Read Frog notebase + card template setup (with UI preview), `course.toml`, no-skip reminders |
| [`study-session`](./skills/study-session/SKILL.md) | Starting or resuming `current_lesson`, or capturing post-class notes | One check per turn by default (+ closed-book batch drills on taught groups), 4-level hints, adaptive pacing + active daily-budget check-in, multimodal anti-cheat HTML (inline `<svg>`, browser-opened zero-text scene overlays & subject-gated audio), conceptual `mistakes/` logging, learner-confirmed atomic flashcards (optional `auto_create_notes`, + zero-text image occlusion reuse) |
| [`study-review`](./skills/study-review/SKILL.md) | After a lesson, next day, end of unit, before an exam, or rating cards on request | Read-only Read Frog HTML diagnostics + `mistakes/`, isomorphic drills, minimal card fixes, and interactive HTML card review on explicit rating request (**never auto-grades unasked**) |

---

## Install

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
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git
agy plugin install ./read-frog-study-skills
```

**Cursor** (skills + MCP from [`read-frog.mcp.json`](./read-frog.mcp.json)):

```bash
git clone --depth 1 https://github.com/ishiko732/read-frog-study-skills.git ~/.cursor/plugins/local/read-frog-study-skills
```

Manual MCP entry for other clients: `https://api.readfrog.app/api/mcp` over Streamable HTTP. Antigravity's `mcp_config.json` uses `{ "mcpServers": { "read-frog": { "serverUrl": "https://api.readfrog.app/api/mcp" } } }`.

---

## Read Frog MCP Setup

OAuth 2.1, no API keys. The first tool call opens Read Frog's consent screen, which has five groups: `account`, `notebases`, `notes`, `card_templates`, `study`. Manage grants at [readfrog.app/mcp](https://readfrog.app/mcp).

Recommended grant:

- **Read**: `notebases`, `notes`, `card_templates`, `study`. `list_cards` / `get_card` need both `notes:read` and `study:read`.
- **Write**: `notes` for flashcards; `notebases` and `card_templates` during setup.
- **Optional**: `study:write` only for actions you explicitly request and confirm: submitting or undoing per-card FSRS ratings after an interactive review session (`record_review` / `undo_review`), daily limits (`update_study_settings`), suspending or burying cards, or putting a log notebase to sleep (`set_notebase_sleep`). Ratings are never submitted unasked. Grant `account` only if you want `whoami`.

Free accounts get 10 MCP tool calls per day (Pro 50); the skills keep calls to a minimum.

---

## Course Workspace

```text
my-study-hub/
├── profile.md            # shared learner profile (the current conversation wins on conflict)
├── SOUL.md               # optional tutor persona (default: gentle companion)
├── jlpt-n2/              # language course (grammar, vocabulary, reading & listening)
│   ├── course.toml       # syllabus, current_lesson, providers, Read Frog field IDs
│   ├── materials/        # textbooks, grammar notes, past-exam audio & PDFs (created on first file)
│   ├── notes/            # lesson recaps + readfrog-pending.md (created on first write)
│   ├── mistakes/         # active / resolved conceptual weak points (created on first entry)
│   ├── graph.json        # concept dependency graph (requires / confused_with; created on first write)
│   └── interactives/     # self-contained HTML widgets (<lesson>-<topic>.html, assets/; created on first write)
└── linear-algebra/       # STEM course (same lazy layout + optional experiments/ code labs)
    ├── course.toml
    └── experiments/      # optional code-lab skeletons for papers and algorithms (created on first lab)
```

A single-course folder puts the same files at its root.

---

## Repository Layout & Validation

```text
read-frog-study-skills/
├── skills/                       # single source of truth
│   ├── study-plan/      (SKILL.md + references/: course-toml-schema, readfrog-notebase-setup, schedule-providers)
│   ├── study-session/   (SKILL.md + references/: flashcard-guide, interactive-visuals, storage-providers, tutor-persona, ux-guidelines)
│   └── study-review/    (SKILL.md)
├── .claude-plugin/               # Claude Code plugin + marketplace
├── .codex-plugin/                # Codex plugin
├── .antigravity-plugin/          # Antigravity plugin
├── .cursor-plugin/               # Cursor plugin
├── read-frog.mcp.json            # MCP server for Claude Code, Codex, and Cursor
├── mcp_config.json               # MCP server for Antigravity
├── skills.sh.json                # skills.sh grouping
├── .github/                      # CI validation (scripts/validate.ts)
├── docs/                         # README.zh-CN.md, README.zh-TW.md, README.ja.md, README.ko.md
├── LICENSE                       # Apache-2.0
└── NOTICE
```

Validate locally (requires `pnpm` and Node 26):

```bash
mkdir -p /tmp/validate-deps && pnpm add --dir /tmp/validate-deps yaml@2.6.1 && NODE_PATH=/tmp/validate-deps/node_modules node .github/scripts/validate.ts
```

---

## License

[Apache License 2.0](./LICENSE). Copyright 2026 ishiko.

[english-shield]: https://img.shields.io/badge/English-gray?style=flat-square
[chinese-shield]: https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-gray?style=flat-square
[traditional-chinese-shield]: https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-gray?style=flat-square
[japanese-shield]: https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-gray?style=flat-square
[korean-shield]: https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-gray?style=flat-square
