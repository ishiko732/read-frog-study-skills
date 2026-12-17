# Workspace Layout & `course.toml`

All three skills share state through plain files, so any host can resume without hidden state.

## 1. Layouts & Detection

```text
<course>/                        # single course: everything at the root
├── profile.md                   # learner profile (override clause required)
├── SOUL.md                      # optional custom tutor persona
├── course.toml                  # syllabus, pointer, providers, Read Frog IDs
├── graph.json                   # concept dependency graph (created on first concept write)
├── materials/                   # textbooks, slides, syllabi, past exams (created on first file)
├── notes/                       # lesson recaps (folder storage; created on first write)
│   └── readfrog-pending.md      # authorized cards awaiting Read Frog sync (created when needed)
├── mistakes/index.md            # conceptual weak-point log (created on first active entry)
├── interactives/                # <lesson>-<slug>.html, assets/, <lesson>-manifest.json (created on first write)
├── experiments/                 # optional <lesson>-<topic>/ code-lab skeletons (created on first lab)
└── .cache/readfrog/             # 7-day <notebase_id>.sqlite + .meta.json cache (created on first export; gitignored)

<hub>/                           # multi-course hub
├── profile.md                   # shared by all courses
├── SOUL.md                      # optional, shared
├── .cache/readfrog/             # shared 7-day SQLite export cache across hub courses (gitignored)
└── <course-slug>/               # everything else from the single-course layout except .cache/
    └── profile.md               # optional course-only learner notes, layered over the hub's
```

Resolve the layout from the current directory:

1. `./course.toml` exists → this is the course root. Load `../profile.md` if it exists (a hub's shared profile), then `./profile.md` on top; precedence is `current conversation > ./profile.md > ../profile.md`. Load `./SOUL.md`, falling back to `../SOUL.md`.
2. Otherwise `*/course.toml` exists → this is a hub. Use the course folder the user names (or ask when there are several) as the course root and apply rule 1.
3. Neither → ask whether the folder is for one course or a hub.

Only `course.toml` and the applicable `profile.md` are scaffolded upfront (plus `.gitignore` entries `.cache/readfrog/`, `*.sqlite`, `*.sqlite.gz`, `*.sqlite3`, `*.sqlite-*` whenever initializing or using a Git repository, so 7-day `export_notebase` SQLite caches in `.cache/readfrog/` stay visible for easy user deletion while never tracked by Git); `graph.json` and subdirectories (`materials/`, `notes/`, `mistakes/`, `interactives/`, `experiments/`, `.cache/readfrog/`) create their parent folders lazily on first real write (including non-blocking background pre-generation of lesson assets after Phase 4), preserving any existing files.

## 2. `course.toml`

```toml
schema_version = 1

[course]
id = "linear-algebra"
title = "Linear Algebra (Strang 5e)"
goal = "Eigenvalues, SVD, and positive definite matrices before the final"
language = "zh-CN"            # explanation and note language
deadline = "2026-12-20"       # optional, YYYY-MM-DD
daily_minutes = 60            # daily active study budget (< 240 by default; excludes known wait/away time; omitted only on fast-track one-lesson courses)
buffer_ratio = 0.25           # optional, 0.20–0.30
current_lesson = "L03"        # the only pointer sessions and schedulers read
phase = "learning"            # "learning" (default) | "consolidating" | "completed"

[providers]
storage = "folder"            # "folder" (default) | "readfrog" | "nmem"
ui = "auto"                   # "auto" | "orca" | "codex" | "claude" | "antigravity" | "cli"
schedule = "manual"           # "manual" | "orca" | "codex" | "claude" | "antigravity"

[readfrog]
notebase_id = "0195f3a0-1234-7000-8000-abcdef012345"   # all IDs stay "" until Read Frog is bound
notebase_name = "Linear Algebra"
template_ids = ["0195f3a2-5678-7000-8000-abcdef012345"]
log_notebase_id = ""          # only for providers.storage = "readfrog"
auto_create_notes = false     # optional; true only after explicit persistent opt-in for this bound notebase_id

# Roles → field IDs from get_notebase_schema (never column names).
[readfrog.field_map]
concept = "0195f3a1-0001-7000-8000-abcdef012345"
question = "0195f3a1-0002-7000-8000-abcdef012345"
answer = "0195f3a1-0003-7000-8000-abcdef012345"
explanation = "0195f3a1-0004-7000-8000-abcdef012345"
example = "0195f3a1-0005-7000-8000-abcdef012345"
lesson = "0195f3a1-0006-7000-8000-abcdef012345"
source = "0195f3a1-0007-7000-8000-abcdef012345"
# audio = ""                  # optional Beta media fields (type = "audio" / "image")
# image = ""

[[materials]]
id = "strang-5e"
title = "Introduction to Linear Algebra, 5th Edition — Gilbert Strang"
path = "materials/strang-5e.pdf"   # relative path or official URL
kind = "textbook"                  # "textbook" | "slides" | "syllabus" | "exam" | "paper" | "code"
errata_url = ""                    # optional: official errata page
# original_url = ""                # translations only: the original-language edition

[[lessons]]
id = "L03"
title = "Column Space and Nullspace"
material_id = "strang-5e"          # optional: [[materials]].id for direct file lookup without directory scans
source_ref = "Ch. 3.1–3.2"
pages = "142-168"                  # optional: PDF page range for source_ref
priority = "P0"                    # optional: "P0" | "P1" | "P2"
status = "in_progress"             # "pending" | "in_progress" | "done" | "skipped"
estimated_minutes = 75
checkpoint = "Finished C(A); resume at pivot/free variables in Ax = 0"
notes_ref = "notes/L03-subspaces.md"
teaching_notes = "Geometric 2D/3D intuition before rank proofs."
```

Lesson status:

- `pending`: not started.
- `in_progress`: paused; resume at `checkpoint`.
- `done`: every core concept distinguished in unassisted transfer and wrap-up saved. Then set `current_lesson` to the next `pending` or `in_progress` lesson in file order, so a prerequisite lesson inserted before a paused one hands back to it.
- `skipped`: bypassed by placement, triage, or the user.

Course `phase`:

- `learning`: lessons remain.
- `consolidating`: no lesson is `pending` or `in_progress`; low-cadence reminders run `study-review` on the last 1–3 lessons (`min(3, |Lessons|)`) and any `active` mistakes.
- `completed`: no lesson is `pending` or `in_progress`, those final 1–3 lessons have consolidation pass evidence with no unresolved `active` mistakes left (missing logs or offline Read Frog alone never prove completion), or the user explicitly ended the course. Read Frog keeps scheduling every card.

`[readfrog].auto_create_notes` (optional boolean): when omitted, `false`, or non-boolean (including older `course.toml` files without the key), new flashcards preview for confirmation before `upload_media` / `create_notes`. Set `auto_create_notes = true` only when the user explicitly grants persistent future auto-creation for the currently bound `notebase_id` (single-batch approval never persists it, and re-binding to a different `notebase_id` clears it back to `false` unless re-confirmed). It never covers `update_notes`, splits, `delete_notes`, ratings, study settings, or template/field edits.

## 3. `profile.md`

The single-course or hub-shared `profile.md` (under about 60 lines) holds cross-course learner traits: background, analogy domains, language, and pacing. An optional hub `<course>/profile.md` (under about 30 lines) holds only learner notes specific to that course, such as analogies or modalities that land there. Neither holds course facts or what other files own: progress (`course.toml`), weak points and prerequisite gaps (`mistakes/`, `graph.json`), or recaps (`notes/`).

```markdown
# Learner Profile

> Override clause: if anything here conflicts with an explicit instruction in the current conversation, follow the conversation.

## Background
- Comfortable with Python and basic calculus.
- Concrete 2x2 / 3x3 counterexamples land faster than abstract definitions.

## Preferences
- Short explanations, early interactive checks.
- Explain in Simplified Chinese; give English terms in parentheses on first use.
```

## 4. `mistakes/index.md`

Created lazily (with `mistakes/`) on the first logged `active` entry; shard by topic for large courses and link the shards from `index.md`.

```markdown
## [M-001] Nullity of a non-square matrix
- **Status**: `active`
- **Lesson**: `L03`
- **Logged**: 2026-11-26
- **Diagnosis**: Used `m - r` instead of `n - r` for an `m x n` matrix; needed a partial hint.
- **Remediation**: Contrast `dim N(A) = n - r` with `dim N(A^T) = m - r` on a `2 x 4` example.
```

Resolution rule (all skills; `∀m ∈ Mistakes: MarksResolved(m) → ∃p ∈ UnassistedPasses(m): session(p) ≠ logSession(m)`, where `Mistakes` = `mistakes/` entries, `logSession(m)` = the session that last logged `m` `active`, `MarksResolved(m)` = sets `m` to `resolved`, `UnassistedPasses(m)` = unassisted passes on `m` since that log, and `session(p)` = the session of pass `p`): log conceptual or rule failures, prerequisite gaps, and hint-assisted passes as `active`—excluding isolated surface slips (typo, IME, arithmetic) where surrounding reasoning or an immediate check already evidences sound understanding (a bare self-correction does not automatically exempt an error on the tested target itself or a recurring slip). Mark an `active` entry `resolved` only after an unassisted pass in a later session than the one that logged it; across days is preferred.

## 5. `graph.json`

One concept graph per course, created lazily on the first real concept write (never pre-created empty). Sessions add one node per key concept they teach; sessions and reviews add edges only between real concepts as they surface. Nothing builds the whole graph up front. Excerpt:

```json
{
  "schema_version": 1,
  "nodes": [
    {
      "id": "column-space",
      "label": "Column Space C(A)",
      "lesson": "L03",
      "requires": ["linear-combination"],
      "confused_with": ["nullspace"],
      "readfrog_note_ids": ["0195f3b0-0001-7000-8000-abcdef012345"]
    },
    {
      "id": "linear-combination",
      "label": "Linear combinations",
      "lesson": "L01",
      "requires": ["vector-arithmetic"]
    },
    {
      "id": "vector-arithmetic",
      "label": "Vector addition and scalar multiplication",
      "external": true,
      "external_course": "../precalculus"
    }
  ]
}
```

- `id` is a unique kebab-case slug; `requires` (upstream prerequisites) and `confused_with` (symmetric, listed on either node) hold node IDs. Omit empty fields.
- `external: true` marks a prerequisite outside this syllabus, so it has no `lesson`. The optional `external_course` is the relative path of the course folder that teaches it.
- `readfrog_note_ids` (optional) maps lapsing cards back to their node. Replace the IDs when notes are split or deleted.
- If `graph.json` does not exist yet, treat the concept graph as empty and skip tracing without blocking; if an existing `graph.json` is malformed or unreadable, report it in one line, skip tracing, and never overwrite it with an empty graph.

## 6. `interactives/<lesson>-manifest.json`

Created lazily and atomically (write `.tmp` then rename) by background or scheduled pre-generation jobs **only after** every prepared interactive asset for `<lesson>` exists on disk and passes anti-cheat and zero-text checks. Background asset jobs write **only** lesson-scoped paths (`interactives/<lesson>-*`, `interactives/assets/<lesson>-*`, `experiments/<lesson>-*/`) and `interactives/<lesson>-manifest.json`—never modifying `course.toml`, `profile.md`, `mistakes/`, or Read Frog state, so live sessions never conflict with background preparation:

```json
{
  "schema_version": 1,
  "lesson_id": "L03",
  "generated_at": "2026-12-17T00:40:00Z",
  "source_ref": "Ch. 3.1–3.2",
  "adapted_from_mistakes": ["M-001"],
  "assets": [
    { "group": 1, "kind": "html", "role": "explore", "path": "interactives/L03-g1-column-space.html", "title": "Column Space Intuition" },
    { "group": 2, "kind": "code_lab", "role": "lab", "path": "experiments/L03-nullspace-basis/", "title": "Nullspace Basis Skeleton" }
  ]
}
```

- `kind` ∈ `{"html", "image", "audio", "code_lab"}` generalizes interactive lesson assets across subjects (`html` / inline-`<svg>` widgets scoped to one concept group at `≤ 200–250` lines, zero-text `image` scene bases + Layer 3 overlays, subject-gated `audio` drills for language/listening courses, and runnable `experiments/` `code_lab` skeletons with `TODO` core steps and no solutions or local grading).
- `study-session` reads `interactives/<current_lesson>-manifest.json` in Batch 2 right after `course.toml` resolves `current_lesson`: if present and valid, Group 1's prepared asset delivers immediately without regeneration delay; if absent, live sessions open lightly in 3–6 s while background jobs prepare Turn 2–N assets.
