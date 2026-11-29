# Atomic Flashcards for Read Frog

Each card must still make sense months later in Read Frog, with no memory of today's chat.

## 1. Pipeline

1. **Select**: cover both (a) the core rules, formulas, classification criteria, and mechanisms this lesson taught or rebuilt, even ones passed on the first try (in-session fluency is not long-term retention), and (b) misses, hinted points, boundary cases, exceptions, confusable pairs, and items the user asked to save. Skip content already in this notebase or in a deck `profile.md` lists and, unless the user asked for them, prerequisites already mastered with no gap exposed and repeat examples of a rule already carded.
2. **Rewrite**: remove conversational wording, pronouns, and throwaway variable names.
3. **Split**: one card per independent rule step, mechanism, condition, boundary case, or proof crux; a table becomes one card per independently recalled mapping, never one card for the whole table.
4. **Map**: fill cells by field ID from `[readfrog.field_map]`, never by column name.

**Coverage invariant** (`∀r ∈ LessonCoreRules: ¬Covered(r) → ∃n ∈ NewNotes: Tests(n, r)`, where `LessonCoreRules` = the rules in Select (a), `Covered(r)` = a note in this notebase or in a deck `profile.md` lists already tests `r`, and `NewNotes` is as in the SKILL.md Contract): a first-try pass never exempts a core rule.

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

**Prompt invariant** (`∀n ∈ WrittenNotes: ¬Deixis(prompt(n)) ∧ (Quantified(prompt(n)) → ExplicitDomain(prompt(n)))`, where `WrittenNotes` = notes whose prompt `create_notes` or `update_notes` writes, and `prompt(n)` = the `Question` or `clozeText` cell): no chat-dependent pointers ("it", "this method", "the previous theorem", "our example"), though symbols defined in the prompt or in standard notation (a matrix \(A\)) are fine (Rule 5); every quantifier, including a bare plural such as "Sorting algorithms need…", names its domain (Rule 7). Limit a rule prompt to cases covered by its answer.

For the 7-column golden schema, `Explanation` starts with one standalone `Rubric: ` (EN) or `判分要点：` (ZH) first line (the self-grading box), then a line break (`\n` in cell strings, `<br>` in Markdown tables) before the reasoning lines (`<details>`). When several answers are valid, state what they must share to count. Copying `Answer` verbatim must satisfy every word of the rubric, so never echo `Question`-domain words absent from `Answer`, require proof/examples that belong below or in `Example`, or merge reasoning onto line 1. Full `Explanation` for Rule 7 (A: `\(\Omega(n \log n)\)`):

- Bad: `Rubric: Gives \(\Omega(n \log n)\) for comparison-based sorting on \(n\) items. Decision-tree height is \(\ge \log_2(n!)\).` (echoes Q's domain; merges reasoning onto line 1)
- Good: `Rubric: States \(\Omega(n \log n)\) (or \(\Omega(\log(n!))\)); an \(O(n \log n)\) upper bound does not count.\nA binary decision tree over \(n!\) permutations has height \(\ge \log_2(n!) = \Omega(n \log n)\).`

If a notebase has no `Source` column, suggest adding one (study-plan setup, with confirmation).

## 3. Math & Cloze

- Math: `\(...\)` inline and `\[...\]` display, keeping both backslashes (`$...$` renders literal dollar signs; bare `(...)` leaves raw TeX).
  - Bad: `(f(x))`, `(A \mid B)`, `$f(x)$` · Good: `\(f(x)\)`, `\(A \mid B\)`
- Cloze (`clozeText` fields): `{{c1::answer}}` or `{{c1::answer::hint}}`. The group number **is** the card's identity and owns its review history. Renumbering moves that history onto other text, and removing a group deletes the card and its history. Keep the numbers of the groups you keep, and leave gaps for Read Frog to close.
- Media cloze (`clozes[].groups` in an `audio` / `image` cell, §5) shares one numbering with the note's text groups and binds `cN` the same way. Clearing (`null`) a media cell deletes all of its groups.

## 4. Write Sequence

1. **Schema**: use `field_map` from `course.toml`. Call `get_notebase_schema` only if the map is missing or a write fails on a field.
2. **Deduplicate**: run one `list_notes` (`notebaseId`, `query` of at least 2 characters on the key term; a literal, case-insensitive substring match over string fields).
3. **Create**: send one `create_notes` call per lesson (`notebaseId`, `rows`: 1–50 items of `{ "cells": { "<field_id>": "<value>" } }`). Do not send an `origin` key. New notes immediately generate cards from the existing templates.
4. **Report**: show a short table (`#`, Concept, prompt summary, Lesson).
5. **Edits**: `update_notes` merges cells (`null` clears one) and needs each note's `expectedUpdatedAt`. Fixing a typo or filling a blank cell is fine. Removing or renumbering cloze groups needs confirmation (§3).

Pending notes: when `create_notes` fails (not connected, auth failed, out of calls, missing `notes:write`), append the rows to `notes/readfrog-pending.md` as a dated block with the target `notebase_id` and the cells keyed by field ID (by `field_map` role while no notebase is bound). At the next session start with Read Frog reachable, deduplicate, `create_notes`, then delete the flushed block. Never drop notes silently.

## 5. Media Cards (`audio` / `image`, Beta)

MCP cannot upload media files yet: the user uploads them on Read Frog (column and template setup: `study-plan`). Once a cell holds `"src": "rf://media/<media-uuid>"`, `update_notes` may write its `description` and `clozes` but **must keep `src` verbatim**. An audio cell:

```json
{
  "src": "rf://media/<media-uuid>",
  "description": "Optional scene overview (never reveal the masked answer)",
  "clozes": [
    {
      "id": "<uuid>",
      "range": { "startMs": 2174, "endMs": 2991 },
      "groups": [1],
      "hint": "Optional constraint (e.g., base form -> target form)"
    }
  ]
}
```

An image cloze has `region: { x, y, width, height }` (fractions of the image) in place of `range`.

Pick the card shape that fits the fact:

1. **Media cloze (`c1`; `c1` + `c2` at most, for a tightly coupled pair)**: recall one word form, particle, or part in real speech or a picture. `Question` follows §2; `description` gives the scene only and **never reveals the masked answer**; `clozes[].hint` states the constraint that leaves one answer. Never pair a whole-rule text prompt with a one-word audio blank on one card.
2. **Full media (`clozes: []`)**: pitch-accent contrasts, shadowing, or listening comprehension, where the front must play unmasked.
3. **Text only (media cell empty)**: classification rules and syntax contrasts.
