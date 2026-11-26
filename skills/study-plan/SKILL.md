---
name: study-plan
description: >-
  Plan a self-study or exam-prep course from a topic, textbooks, papers, or a
  deadline: check time feasibility, triage the syllabus, bind or create a Read
  Frog notebase and card template, scaffold course.toml and workspace folders,
  and set up reminders that never skip lessons. Use when the user says "I want
  to learn...", brings course PDFs or a syllabus to plan around, or sets an
  exam or completion deadline.
---

# Study Plan

Turn a learning goal into a realistic syllabus, a bound Read Frog notebase, workspace state in `course.toml`, and optional reminders.

If `course.toml` already exists: teaching or post-class capture → `study-session`; weak points, lapsing cards, or `mistakes/` → `study-review`.

**Web rule**: search the web by default (ask only if the host requires approval; offline, fall back silently to local files) and cite every external source.

## Phase 1: Discovery (only what is missing)

1. Ask any missing core questions in one turn: goal (exam, application, foundations, or papers), `deadline` and `daily_minutes`, and relevant background.
2. Look for materials in the workspace and `materials/` first. From long PDFs or books, read only the table of contents and any syllabus or highlight marks. For each textbook, confirm the edition and record its `errata_url` and, for a translation, `original_url` (web rule). Without a primary textbook or syllabus, offer 2–3 tracks (difficulty, style, length, official URL).
3. For each paper, find 2–4 closely related works (foundational prior work, baseline, follow-up or rebuttal) and any official code (web rule). State each relation in one line, add the ones the user picks to `[[materials]]`, and note reproducible algorithms as code-lab candidates in that lesson's `teaching_notes`.
4. If the starting point is unclear, offer a 3–5 question placement check and mark mastered lessons `status = "skipped"`.

## Phase 2: Feasibility & Triage

1. Capacity = study days until `deadline` × `daily_minutes`. Reserve 20–30% (`buffer_ratio`) for review and pre-exam synthesis.
2. When scope exceeds net capacity:
   1. Ask for the official syllabus or past papers, and check highlights or annotations in local files.
   2. If scope is still unclear, look up public syllabi and high-frequency topics (web rule).
   3. Tag each lesson `P0` (must master), `P1` (support), or `P2` (optional); mark low-yield lessons `skipped`.
3. With a bound notebase on a tight timeline, read `get_study_settings` and propose changes to `srsNewPerDay`, `srsReviewsPerDay`, or `srsDesiredRetention`. Call `update_study_settings` only after confirmation; it needs `study:write`.

## Phase 3: Read Frog Notebase

Follow [references/readfrog-notebase-setup.md](./references/readfrog-notebase-setup.md) for every call and payload. Each path ends in **one confirmation** that covers everything shown.

1. `list_notebases` (`whoami` only when the account is unclear).
2. **Candidate exists**: inspect it read-only, show its columns and current card face, and propose any fixes (missing `Source` column, golden template). Bind and apply after confirmation.
3. **None fits**: show the 7-column table and a rendered Front/Back UI preview with sample values. After confirmation, create everything in one `create_notebase` call with `initialColumns`, then lint with `preview_card_template` and save the template.
4. Record `notebase_id`, `template_ids`, and `[readfrog.field_map]` in `course.toml`. Use field IDs, never column names.

If Read Frog is not connected or auth fails, give a one-line hint (add the MCP server `https://api.readfrog.app/api/mcp`; the first call opens OAuth consent), leave the `[readfrog]` IDs empty, and continue with Phase 4. Bind on a later run; learning never waits for Read Frog.

## Phase 4: Workspace, Git & Reminders

File formats: [references/course-toml-schema.md](./references/course-toml-schema.md). Schedulers: [references/schedule-providers.md](./references/schedule-providers.md).

1. Detect the layout (single course or multi-course hub). In an empty folder, ask.
2. Write `course.toml` (each lesson with `source_ref`, plus `pages` for PDFs), `graph.json` (`{"schema_version":1,"nodes":[]}`), and `profile.md` (with its override clause), and create `materials/`, `notes/`, `mistakes/`, and `interactives/`. Create `SOUL.md` only if the user asks to customize the tutor persona.
3. Git: outside a repository, offer `git init`. Inside one, `git add` changed course files.
4. Optional reminders: ask for the time and cadence, then configure the host scheduler. Scheduled runs resume `current_lesson` and never advance it on their own.

Done when `course.toml` has the buffer, `P0`–`P2` tags, material metadata, and Read Frog IDs (empty only while Read Frog is unreachable), `graph.json` is initialized, `profile.md` has the override clause, and all four folders exist.

## Contract & Invariants

- **Pre**: `Topic(T) ∨ SourceMaterial(S)` — User supplies a topic or source material to plan.
- **Post**: `∃course.toml ∧ ∃graph.json ∧ (Online(ReadFrog) → ∃Notebase(T))` — Workspace scaffolded and Read Frog notebase ready when online.
- **DAG & concept-only graph**: `∀u, v ∈ V(graph): Requires⁺(u, v) → u ≠ v` and `∀v ∈ V(graph): Concept(v) ∧ ¬Paper(v)` — `graph.json` is strictly acyclic and stores knowledge concepts (including `external: true` prerequisites), never papers.
- **Two-stage course completion**: `(∀l ∈ RequiredLessons: status(l) = done) → status(course) = consolidating` — Never jump straight to `completed` or stop schedules before consolidation is confirmed.
- **Destructive gate**: `∀op ∈ DestructiveOps: Execute(op) → ExplicitUserConfirm(op)` — Confirm explicitly before deleting notes/templates or altering schedules destructively.

## Hard Boundaries

- No notebase binding, new field, or template change before the user confirms what was shown.
- `delete_notebase`, `delete_notebase_field`, `delete_card_template`, and `update_study_settings` need explicit approval after stating the blast radius.
- Never call `record_review` or `undo_review`.
- Never `git push` without explicit permission.
