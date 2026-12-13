# Recap Storage (`providers.storage`)

Recaps follow this setting. `course.toml` and any lazily created `graph.json`, `mistakes/`, or `notes/readfrog-pending.md` always stay local.

## Recap Format (about 40–120 lines)

```markdown
# L03 — Column Space & Nullspace
- **Date**: 2026-11-26 · **Minutes**: 45 · **Status**: `done` (or `in_progress` at <checkpoint>)
- **Materials**: Strang 5e Ch. 3.1–3.2

## Key Concepts
- \(C(A) \subseteq \mathbb{R}^m\): all \(Ax\); \(Ax = b\) is solvable iff \(b \in C(A)\).
- \(N(A) \subseteq \mathbb{R}^n\): solutions of \(Ax = 0\); \(\dim N(A) = n - r\).

## Mastery
- **Independent**: subspace closure test; pivot columns of \(C(A)\).
- **With hints**: free-variable setup without mixing up \(m\) and \(n\) → `[M-001]`.

## Artifacts
- `interactives/L03-column-vs-nullspace.html`; 5 Read Frog notes (`L03`).
```

Include **Minutes** (today's cumulative active learner study minutes on this lesson—reading, thinking, answering checks, and working labs, excluding known model/tool wait latency and away breaks without inferring away time from slow thoughtful replies—summed across same-day resumes and reset on a new **Date**) whenever `course.daily_minutes` is set (`readfrog`: on the first line of `Summary`, with `UpdatedDate` as the **Date**).

## Providers

**`folder`** (default): read `notes_ref` from the previous lesson. Create `notes/` lazily if missing, write `notes/<lesson-id>-<slug>.md`, and set `notes_ref`.

**`readfrog`** (recaps synced inside Read Frog):

- Setup: a separate log notebase in `readfrog.log_notebase_id` with `string` columns `Lesson`, `Title`, `Status`, `Summary`, `Mistakes`, `UpdatedDate`, mapped by field ID.
- Keep it out of review: give it no card template. If one gets added, propose `set_notebase_sleep`; it needs confirmation and `study:write`.
- Read: `list_notes` (`notebaseId`, `query: "<lesson id>"`). The query is a substring match, so `L1` also matches `L10`; keep only rows whose `Lesson` cell equals the ID.
- Write: `update_notes` (with `expectedUpdatedAt`) on the existing row for this lesson, otherwise `create_notes`. Set `notes_ref = "readfrog://note/<note_id>"`.

**`nmem`** (Nowledge Mem available):

- Read: search `<course.id> <lesson id>` at session start.
- Write: save the recap tagged with `<course.id>` and `<lesson_id>`, and set `notes_ref` to the memory ID.

**Fallback (any provider)**: if the provider fails, create `notes/` if missing, write the recap to `notes/<lesson-id>-<slug>.md`, and say so in one line.
