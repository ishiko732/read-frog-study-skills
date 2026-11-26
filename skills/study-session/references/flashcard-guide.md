# Atomic Flashcards for Read Frog

Each card must still make sense months later in Read Frog, with no memory of today's chat.

## 1. Pipeline

1. **Rewrite**: remove conversational wording, pronouns, and throwaway variable names.
2. **Split**: one card per mechanism, condition, boundary case, or proof crux.
3. **Map**: fill cells by field ID from `[readfrog.field_map]`, never by column name.

## 2. Quality Rules

| # | Rule | Bad | Good |
| :- | :- | :- | :- |
| 1 | One fact per card | "Define rank and nullity, then prove rank–nullity." | "For an \(m \times n\) matrix \(A\) of rank \(r\), what is \(\dim N(A)\)?" → "\(n - r\)" |
| 2 | Unambiguous prompt | "What happens when a matrix is singular?" | "How many pivots does elimination give on an \(n \times n\) singular matrix?" → "Fewer than \(n\)." |
| 3 | No yes/no prompts | "Does \(AB = BA\) for square matrices?" | "If \(A\) has distinct eigenvalues, when does a square matrix \(B\) satisfy \(AB = BA\)?" → "When \(B\) is diagonal in \(A\)'s eigenbasis (shared eigenvectors)." |
| 4 | The answer doesn't repeat the prompt | A: "The derivative of \(\ln x\) is \(1/x\)." | A: "\(\frac{1}{x}\)" |
| 5 | Stands alone (no context-dependent free variables) | "When does it guarantee convergence?" / "Why did step 2 fail in our example?" | "When does the Monotone Convergence Theorem guarantee a real sequence converges?" / "Why does L'Hôpital not apply to \(\lim_{x \to 0} \frac{\cos x}{x}\)?" → "The form is \(1/0\), not \(0/0\)." |
| 6 | Traceable `Source` | "from our chat", "uploaded PDF", blank | `Strang 5e, Ch. 3.2, p. 142`, a canonical URL, or `notes/L03-subspaces.md` |
| 7 | Explicit quantifier domain | "What is the worst-case lower bound for all sorting algorithms?" / "Sorting algorithms need \(\Omega(n \log n)\) time — why?" | "What is the worst-case time lower bound for all **comparison-based** sorting algorithms on \(n\) items?" → "\(\Omega(n \log n)\)" |

**Prompt invariant** (`∀n ∈ WrittenNotes: ¬Deixis(prompt(n)) ∧ (Quantified(prompt(n)) → ExplicitDomain(prompt(n)))`, where `WrittenNotes` = notes whose prompt `create_notes` or `update_notes` writes, and `prompt(n)` = the `Question` or `clozeText` cell): no chat-dependent pointers ("it", "this method", "the previous theorem", "our example"), though symbols defined in the prompt or in standard notation (a matrix \(A\)) are fine (Rule 5); every quantifier, including a bare plural such as "Sorting algorithms need…", names its domain (Rule 7).

For the 7-column golden schema, `Explanation` starts with one `Rubric: ` (EN) or `判分要点：` (ZH) line, which renders in the highlighted self-grading box. Reasoning lines follow it and render inside `<details>`. If a notebase has no `Source` column, suggest adding one (study-plan setup, with confirmation).

## 3. Math & Cloze

- Math: `\(...\)` inline and `\[...\]` display. `$...$` shows up as literal dollar signs.
- Cloze (`clozeText` fields): `{{c1::answer}}` or `{{c1::answer::hint}}`. The group number **is** the card's identity and owns its review history. Renumbering moves that history onto other text, and removing a group deletes the card and its history. Keep the numbers of the groups you keep, and leave gaps for Read Frog to close.

## 4. Write Sequence

1. **Schema**: use `field_map` from `course.toml`. Call `get_notebase_schema` only if the map is missing or a write fails on a field.
2. **Deduplicate**: run one `list_notes` (`notebaseId`, `query` of at least 2 characters on the key term; a literal, case-insensitive substring match over string fields).
3. **Create**: send one `create_notes` call per lesson (`notebaseId`, `rows`: 1–50 items of `{ "cells": { "<field_id>": "<value>" } }`). Do not send an `origin` key. New notes immediately generate cards from the existing templates.
4. **Report**: show a short table (`#`, Concept, prompt summary, Lesson).
5. **Edits**: `update_notes` merges cells (`null` clears one) and needs each note's `expectedUpdatedAt`. Fixing a typo or filling a blank cell is fine. Removing or renumbering cloze groups needs confirmation (§3).

Pending notes: when `create_notes` fails (not connected, auth failed, out of calls, missing `notes:write`), append the rows to `notes/readfrog-pending.md` as a dated block with the target `notebase_id` and the cells keyed by field ID (by `field_map` role while no notebase is bound). At the next session start with Read Frog reachable, deduplicate, `create_notes`, then delete the flushed block. Never drop notes silently.
