# Atomic Flashcards for Read Frog

Each card must still make sense months later in Read Frog, with no memory of today's chat.

## 1. Pipeline

1. **Rewrite**: remove conversational wording, pronouns, and throwaway variable names.
2. **Split**: one card per mechanism, condition, boundary case, or proof crux.
3. **Map**: fill cells by field ID from `[readfrog.field_map]`, never by column name.

## 2. Quality Rules

| # | Rule | Bad | Good |
| :- | :- | :- | :- |
| 1 | One fact per card | "Define rank and nullity, then prove rank–nullity." | "For an \(m \times n\) matrix of rank \(r\), what is \(\dim N(A)\)?" → "\(n - r\)" |
| 2 | Unambiguous prompt | "What happens when a matrix is singular?" | "How many pivots does elimination give on an \(n \times n\) singular matrix?" → "Fewer than \(n\)." |
| 3 | No yes/no prompts | "Does \(AB = BA\) for square matrices?" | "If \(A\) has distinct eigenvalues, when does \(AB = BA\)?" → "When \(B\) is diagonal in \(A\)'s eigenbasis (shared eigenvectors)." |
| 4 | The answer doesn't repeat the prompt | A: "The derivative of \(\ln x\) is \(1/x\)." | A: "\(\frac{1}{x}\)" |
| 5 | Stands alone outside the chat | "Why did step 2 fail in our example?" | "Why does L'Hôpital not apply to \(\lim_{x \to 0} \frac{\cos x}{x}\)?" → "The form is \(1/0\), not \(0/0\)." |
| 6 | Traceable `Source` | "from our chat", "uploaded PDF", blank | `Strang 5e, Ch. 3.2, p. 142`, a canonical URL, or `notes/L03-subspaces.md` |

For the 7-column golden schema, `Explanation` starts with one `Rubric: ` (EN) or `判分要点：` (ZH) line, which renders in the highlighted self-grading box. Reasoning lines follow it and render inside `<details>`. If a notebase has no `Source` column, suggest adding one (study-plan setup, with confirmation).

### Closed Atomic Sentence Check

- **No free variables (`L(t)`, never open formula `L(x)`)**: `∀c ∈ Cards: FreeVars(front(c)) = ∅` — Bind every referent to a concrete term `t` (no dangling "it", "this method", or "the previous theorem") so the card front has a self-contained truth value / unique answer outside the lesson context.
  - Bad (`L(x)`): "When does it guarantee convergence?"
  - Good (`L(t)`): "When does the Monotone Convergence Theorem guarantee a sequence converges?"
- **Atomic over conjunctive**: Prefer independently testable atomic sentences `P(t)`, `Q(t)` over packing `P(t) ∧ Q(t) ∧ R(t)` into one card, unless the recall target itself is a named bundle.

## 3. Math & Cloze

- Math: `\(...\)` inline and `\[...\]` display. `$...$` shows up as literal dollar signs.
- Cloze (`clozeText` fields): `{{c1::answer}}` or `{{c1::answer::hint}}`. The group number **is** the card's identity and owns its review history. Renumbering moves that history onto other text, and removing a group deletes the card and its history. Keep the numbers of the groups you keep, and leave gaps for Read Frog to close.

## 4. Write Sequence

1. **Schema**: use `field_map` from `course.toml`. Call `get_notebase_schema` only if the map is missing or a write fails on a field.
2. **Deduplicate**: run one `list_notes` (`notebaseId`, `query` of at least 2 characters on the key term; a literal, case-insensitive substring match over string fields).
3. **Create**: send one `create_notes` call per lesson (`notebaseId`, `rows`: 1–50 items of `{ "cells": { "<field_id>": "<value>" } }`). Do not send an `origin` key. New notes immediately generate cards from the existing templates.
4. **Report**: show a short table (`#`, Concept, prompt summary, Lesson).
5. **Edits**: `update_notes` merges cells (`null` clears one) and needs each note's `expectedUpdatedAt`. Fixing a typo or filling a blank cell is fine. Removing or renumbering cloze groups needs confirmation (§3).

Pending cards: when a write fails (not connected, auth failed, out of calls, missing `notes:write`), append the rows to `notes/readfrog-pending.md` as a dated block with the target `notebase_id` and the cells keyed by field ID (by `field_map` role while no notebase is bound). At the next session start with Read Frog reachable, deduplicate, `create_notes`, then delete the flushed block. Never drop cards silently.
