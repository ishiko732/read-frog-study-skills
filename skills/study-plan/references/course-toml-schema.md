# Workspace Layout & `course.toml`

All three skills share state through plain files, so any host can resume without hidden state.

## 1. Layouts & Detection

```text
<course>/                        # single course: everything at the root
├── profile.md                   # learner profile (override clause required)
├── SOUL.md                      # optional custom tutor persona
├── course.toml                  # syllabus, pointer, providers, Read Frog IDs
├── materials/                   # textbooks, slides, syllabi, past exams
├── notes/                       # lesson recaps (folder storage provider)
│   └── readfrog-pending.md      # cards not yet written to Read Frog
├── mistakes/index.md            # weak-point log
└── interactives/                # <lesson>-<topic>.html widgets

<hub>/                           # multi-course hub
├── profile.md                   # shared by all courses
├── SOUL.md                      # optional, shared
└── <course-slug>/               # course.toml, materials/, notes/, mistakes/, interactives/
```

Resolve the layout from the current directory:

1. `./course.toml` exists → this is the course root. Load `./profile.md` and `./SOUL.md`; if `./profile.md` is missing, use `../profile.md` and `../SOUL.md` (started inside a hub course).
2. Otherwise `*/course.toml` exists → this is a hub. Use the course the user names, or ask when there are several.
3. Neither → ask whether the folder is for one course or a hub.

## 2. `course.toml`

```toml
schema_version = 1

[course]
id = "linear-algebra"
title = "Linear Algebra (Strang 5e)"
goal = "Eigenvalues, SVD, and positive definite matrices before the final"
language = "zh-CN"            # explanation and note language
deadline = "2026-12-20"       # optional, YYYY-MM-DD
daily_minutes = 60
buffer_ratio = 0.25           # 0.20–0.30
current_lesson = "L03"        # the only pointer sessions and schedulers read

[providers]
storage = "folder"            # "folder" (default) | "readfrog" | "nmem"
ui = "auto"                   # "auto" | "orca" | "codex" | "claude" | "cli"
schedule = "manual"           # "manual" | "orca" | "codex" | "claude"

[readfrog]
notebase_id = "0195f3a0-1234-7000-8000-abcdef012345"
notebase_name = "Linear Algebra"
template_ids = ["0195f3a2-5678-7000-8000-abcdef012345"]
log_notebase_id = ""          # only for providers.storage = "readfrog"

# Roles → field IDs from get_notebase_schema (never column names).
[readfrog.field_map]
concept = "0195f3a1-0001-7000-8000-abcdef012345"
question = "0195f3a1-0002-7000-8000-abcdef012345"
answer = "0195f3a1-0003-7000-8000-abcdef012345"
explanation = "0195f3a1-0004-7000-8000-abcdef012345"
example = "0195f3a1-0005-7000-8000-abcdef012345"
lesson = "0195f3a1-0006-7000-8000-abcdef012345"
source = "0195f3a1-0007-7000-8000-abcdef012345"

[[materials]]
id = "strang-5e"
title = "Introduction to Linear Algebra, 5th Edition — Gilbert Strang"
path = "materials/strang-5e.pdf"   # relative path or official URL
kind = "textbook"                  # "textbook" | "slides" | "syllabus" | "exam" | "paper"

[[lessons]]
id = "L03"
title = "Column Space and Nullspace"
source_ref = "Ch. 3.1–3.2"
priority = "P0"                    # "P0" | "P1" | "P2"
status = "in_progress"             # "pending" | "in_progress" | "done" | "skipped"
estimated_minutes = 75
checkpoint = "Finished C(A); resume at pivot/free variables in Ax = 0"
notes_ref = "notes/L03-subspaces.md"
teaching_notes = "Geometric 2D/3D intuition before rank proofs."
```

Lesson status:

- `pending`: not started.
- `in_progress`: paused; resume at `checkpoint`.
- `done`: unassisted transfer check passed and wrap-up saved. Then set `current_lesson` to the next `pending` lesson.
- `skipped`: bypassed by placement, triage, or the user.

## 3. `profile.md`

Keep it under about 60 lines. It holds learner traits only (background, analogy domains, pacing), never course facts.

```markdown
# Learner Profile

> Override clause: if anything here conflicts with an explicit instruction in the current conversation, follow the conversation.

## Background
- Comfortable with Python and basic calculus; rusty on rank proofs.
- Concrete 2x2 / 3x3 counterexamples land faster than abstract definitions.

## Preferences
- Short explanations, early interactive checks.
- Explain in Simplified Chinese; give English terms in parentheses on first use.
```

## 4. `mistakes/index.md`

Shard by topic for large courses and link the shards from `index.md`.

```markdown
## [M-001] Nullity of a non-square matrix
- **Status**: `active`
- **Lesson**: `L03`
- **Logged**: 2026-11-26
- **Diagnosis**: Used `m - r` instead of `n - r` for an `m x n` matrix; needed a partial hint.
- **Remediation**: Contrast `dim N(A) = n - r` with `dim N(A^T) = m - r` on a `2 x 4` example.
```

Resolution rule (all skills): log a point as `active` when it failed or needed hints. Mark it `resolved` only after an unassisted pass in a later session than the one that logged it; across days is preferred.
