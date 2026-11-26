---
name: study-session
description: >-
  Run an adaptive Socratic study session for the current lesson, build
  anti-cheat interactive visuals and code labs, or turn external lecture notes
  and readings into recaps, mistake logs, and atomic Read Frog flashcards. Use
  when starting or resuming a lesson from course.toml, teaching a concept
  interactively, or capturing post-class materials into Read Frog.
---

# Study Session

Teach through active checks, never walls of lecture text. At the end, save honest mastery notes and atomic Read Frog flashcards.

No `course.toml`, or a syllabus change → `study-plan`. Weak-point drills or `phase = "consolidating"` → `study-review`.

## Start

1. Find `course.toml` (current folder, or a hub course folder). `profile.md` and `SOUL.md` sit next to it, or one level up in a hub.
2. Persona: follow `SOUL.md` if present, otherwise [references/tutor-persona.md](./references/tutor-persona.md). Precedence: the current conversation, then `SOUL.md`, then `profile.md`.
3. Read `current_lesson`, its `status`, `checkpoint`, `source_ref`, `pages`, and `teaching_notes`, plus `[providers]` and `[readfrog]`. From long materials, read only that lesson's page or section range.
4. Load `active` entries in `mistakes/` related to today's topic or its prerequisites (`graph.json` `requires`, if present).
5. Read the previous lesson's recap via `providers.storage` ([references/storage-providers.md](./references/storage-providers.md)). If it is more than 3 days old, open with a 2-minute warm-up on it and those `active` mistakes, and mention the Read Frog backlog (`get_review_backlog`).
6. If `notes/readfrog-pending.md` has entries and Read Frog is reachable, flush them ([references/flashcard-guide.md](./references/flashcard-guide.md) §4).

**Read Frog offline** (not connected, auth failed, out of calls, or missing a scope): say so in one line; the first time, add a connection hint (MCP server `https://api.readfrog.app/api/mcp`, OAuth consent on first call). Never block the lesson: queue new cards in `notes/readfrog-pending.md`.

| Entry | Path |
| :- | :- |
| `status = "pending"` | Teach from the start (§1). |
| `status = "in_progress"` | Recap the `checkpoint` in one line and continue from there. |
| External materials dropped in | Ask 1–2 crux checks only if understanding is unclear, then go to wrap-up (§3). |

## 1. Teaching

- **Four beats per concept**: (1) the intuition and the problem it solves, before notation; (2) an analogy from `profile.md`; (3) the learner supplies the key step; (4) an unassisted transfer check in a fresh context.
- **One check question per turn.** Wait for the answer.
- **Hint ladder, one rung per turn**: Nudge (point at the condition) → Structure (skeleton, no values) → Partial (first step, or two options) → Reveal (worked solution, why the trap happened, then a fresh parallel check).
- **Errata & original text**: on key definitions or theorems, suspected typos, translation ambiguity, or recent field updates, check `errata_url` / `original_url` on the web (on by default; ask only if the host requires approval; offline, use local files) and cite it. Explain in the learner's language, with the original terms and any errata differences.
- **Adapt**:
  - 2 misses in a row on the same shape: drop to a smaller sub-goal or switch modality (visual, code, table).
  - Instant correct answer with a clear explanation: skip drills and go to a counterexample or the next step.
  - Fatigue or low time: stop at a sub-topic boundary and set `status = "in_progress"` with a precise `checkpoint`.
  - Missing prerequisite: trace `graph.json` `requires` 1–2 hops. If the learner is still stuck at a node with no in-course prerequisite, probe 1–2 questions for a gap outside the syllabus and add it as an `external` node with a `requires` edge. Then size it:
    - Small: a 2–5 minute patch now, logged `active` in `mistakes/`, plus 1–2 atomic cards if it will recur.
    - Large: offer a prerequisite lesson inserted before this one in `course.toml` (e.g. `L03-pre`; this lesson resumes after it) or a separate course via `study-plan`, linked by `external_course`. Change nothing until the user picks.

## 2. Interactive Visuals & Code Labs

Read [references/interactive-visuals.md](./references/interactive-visuals.md) before building a widget. Save it to `interactives/<lesson>-<topic>.html` and present it per `providers.ui`.

- **Exploratory** widgets (sliders, truth-table filters, diagrams, numerical experiments) may react locally right away.
- **Practice** widgets never contain answers, hashes, or grading logic. They collect the learner's input and send or copy it back to you for grading in chat.
- **Code labs** (implementable papers or algorithms): a minimal runnable skeleton in `experiments/<lesson>-<topic>/` with the core formula or step left as a `TODO` for the learner, and no reference solution or asserting tests. Diagnose their code and output in chat.

## 3. Wrap-Up

Run at lesson end, at a clean pause, or right away for external materials.

1. **Mistakes**: separate first-try passes from hint-assisted ones. Log failed or hinted points `active`. Mark older items `resolved` only after an unassisted pass in a later session than the one that logged them.
2. **Where it belongs**: ask "would this hold for a different learner?" Yes → Read Frog and `notes/`; no (habits, pacing, analogies) → `profile.md`.
3. **State**: write the recap via `providers.storage`, then update `course.toml` (`done` and advance `current_lesson`, or `in_progress` with a `checkpoint`).
4. **Flashcards**: follow [references/flashcard-guide.md](./references/flashcard-guide.md). Create new notes directly with `create_notes` unless the user asked to preview first, then show a summary table. If Read Frog is offline, queue them as above.
5. **Graph**: update `graph.json` (create `{"schema_version":1,"nodes":[]}` if missing) with one node per key concept taught (`id`, `label`, `lesson`, `requires`, `confused_with`, `readfrog_note_ids`) and any edges exposed today.
6. **Course end**: once no lesson is `pending` or `in_progress`, set `phase = "consolidating"` and keep the reminder, offering a lower cadence (every other day or weekly) that runs `study-review` on the last 2–3 lessons. If the user ends the course instead, mark the rest `skipped`, set `phase = "completed"`, and ask whether to stop the reminder (Orca: `orca automations edit <id> --trigger none`); cards keep their FSRS schedule in Read Frog.
7. **Git**: inside a Git repository, `git add` the changed files, `experiments/` included.

## Contract & Invariants

- **Pre**: `∃course.toml ∧ TargetLesson(l)` — Expects a workspace scaffolded by `study-plan`. **Fallback when `¬∃course.toml`**: do not assume scaffolded files exist; explicitly recommend running `study-plan` first, or ask whether to run a lightweight ad-hoc session without writing `course.toml`/`graph.json`.
- **Post**: `Logged(l) ∧ ((Online(ReadFrog) → CreatedNotes(l)) ∧ (¬Online(ReadFrog) → AppendedPending(l)))` — Lesson logged locally, and cards either synced to Read Frog or queued in `readfrog-pending.md`.
- **Read-only FSRS**: `∀a ∈ AgentOps: ¬Calls(a, record_review) ∧ ¬Calls(a, undo_review)` — Never grade cards or undo reviews on the user's behalf.
- **Anti-cheat artifacts**: `∀w ∈ PracticeWidgets ∪ Experiments: ¬EmbedsAnswer(w) ∧ ¬LocalGrade(w)` — Interactive widgets and `experiments/` never embed answers or grade locally.
- **Never skip `in_progress`**: `(∃l: status(l) = in_progress) → NextLesson = l` — Even if an external prerequisite lesson is inserted earlier, finish or explicitly defer the `in_progress` lesson first.
- **Closed atomic cards**: `∀c ∈ NewCards: FreeVars(front(c)) = ∅` — Every new card front binds all referents to concrete terms (see [references/flashcard-guide.md](./references/flashcard-guide.md)).

## Hard Boundaries

- At most one check question per turn.
- No answers or grading logic inside practice widgets or code-lab skeletons.
- Read Frog fields use `\(...\)` / `\[...\]` math and no chat-relative wording (never `$...$`).
- Never call `record_review` or `undo_review`; ratings happen only in Read Frog's review screen.
- Ask before `delete_notes`, `delete_card_template`, `delete_notebase`, removing or renumbering `{{cN::…}}` groups, `set_card_suspended`, `set_card_buried`, `set_notebase_sleep`, or `update_study_settings`.
- Never move `current_lesson` past an unfinished lesson, insert lessons, or stop reminders without the user's choice.
- Never `git push` without explicit permission.
