---
name: study-review
description: >-
  Run FSRS-aware consolidation of weak points after lessons, across days, or
  before exams, using Read Frog study stats, review history, and local mistake
  logs. Never grades cards for the learner. Use when the user asks to review
  weak spots, consolidate a unit, diagnose recurring lapses, or fix leech
  flashcards.
---

# Study Review

Use Read Frog's real review data and the local `mistakes/` log to drill weak concepts, without touching Read Frog's scheduling data.

Brand-new lessons or post-class capture → `study-session`. Syllabus or notebase changes → `study-plan`.

## Iron Law: Never Grade for the Learner

Never call `record_review` or `undo_review`, even if asked. Each rating writes permanent FSRS history, and drills in chat are not flashcard recall. Real ratings happen only in Read Frog's review screen.

## 1. Read-Only Diagnosis

1. From `course.toml`, read `readfrog.notebase_id` and `field_map`. `profile.md` and `SOUL.md` sit next to it, or one level up in a hub.
2. Read-only Read Frog calls, about 4 of the daily budget (Free accounts get 10):
   - `get_study_stats` and `get_review_backlog` (`notebaseIds: [id]`) for due and overdue pressure.
   - `list_review_history` (`notebaseId`, `limit: 100`, newest first) for repeated `rating: "again"` / `"hard"` and falling `afterRetentionDays90`.
   - `list_cards` (`notebaseId`) or `get_card` for `lapses`, `retentionDays90`, `stability`, and the rendered `front`/`back`. These need `notes:read` and `study:read`.
3. **Fallback**: if Read Frog is offline, out of calls, or missing a scope, say so in one line and continue from `mistakes/` and `notes/` alone.
4. Load the `active` entries in `mistakes/`.
5. Write a weak-point summary of at most 2k characters: the top 3–5 fragile concepts, confusable pairs, and candidate leech or "fat" cards, plus a 3–5 bullet plan. Share it before drilling.

**Persona**: follow `SOUL.md` if present; the current conversation overrides it. Otherwise be warm and patient, name what is sound before correcting, and never treat ASCII math or typing friction as a concept gap.

## 2. Targeted Drills

Ask one question per turn. Escalate hints one rung at a time (Nudge → Structure → Partial → Reveal). After 2 misses in a row, drop to a smaller sub-goal or switch modality.

| Signal | Drill | Card change (proposal) |
| :- | :- | :- |
| **Fat card** (several facts or steps) | Teach the exact sub-step that lapsed. | Split it into single-fact notes. |
| **High-lapse concept** (atomic, keeps lapsing) | New angle: counterexample, application, or isomorphic variant. | Keep the card. Add a boundary or intuition card only if one is missing. |
| **Confusable pair** | Test the exact case where A and B diverge. | One contrast card ("A vs B on [criterion]"), never a reworded duplicate. |

**Isomorphic variants** keep the same concept, theorem condition, and reasoning depth. They change the surface context, the numbers, and the position of the correct option, so the learner cannot pass on pattern memory.

## 3. Sync

1. **`mistakes/`**: mark an entry `resolved` only after an unassisted pass in a later session than the one that logged it. Keep hint-assisted passes `active` with updated notes, and log any new traps as `active`.
2. **Recap**: write a short consolidation summary via `providers.storage` (default: `notes/<lesson-id>-review-<date>.md`). Inside a Git repository, `git add` the changes.
3. **New cards**: create them directly with `create_notes`.
   - Each card holds one fact, stands alone outside the chat, uses `\(...\)` / `\[...\]` math, has a traceable `Source`, and its cells are keyed by field ID.
   - Deduplicate first with one `list_notes` query.
   - If the write fails, append the rows to `notes/readfrog-pending.md` (dated, with `notebase_id`); the next session flushes them.
4. **Ask first**: `delete_notes` or `delete_card_template` (deletes cards and their review history; replaced fat cards lose their history), removing or renumbering `{{cN::…}}` groups in `update_notes`, `set_card_suspended`, `set_card_buried`, `set_notebase_sleep`, and `update_study_settings`.

## Hard Boundaries

- Zero `record_review` / `undo_review` calls.
- Read Frog diagnostics stay read-only; every change follows the confirmation rules in §3.
- No reworded duplicate cards; use isomorphic drills or one true contrast card.
- Never `git push` without explicit permission.
