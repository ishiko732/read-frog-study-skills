# Read Frog Notebase & Golden Template Setup

Payload shapes below match the Read Frog MCP server. Do not invent tools or fields.

## 1. Contracts

- **Field IDs, never names**: note cells and template layouts reference field IDs (UUIDs).
- **Field types**: `string`, `number`, `boolean`, `date`, `select`, `clozeText`, plus Beta `audio` and `image` (§4). A field's type never changes; `update_notebase_field` only renames it or edits its options.
- **Primary field**: the first entry of `create_notebase`'s `options.initialColumns`. There is no `isPrimary` input. Calling `create_notebase` without `initialColumns` adds a primary `Text` column you do not want.
- **Optimistic writes**: `update_notes`, `update_notebase_field`, and `update_card_template` require `expectedUpdatedAt` (from `get_note` / `list_notes`, `get_notebase_schema`, `get_card_template`).
- **Default templates**: while a notebase has no template, Read Frog may add one when column names fit a built-in shape. Every template generates its own card per note, so update an existing template instead of adding a second one.
- **Pagination**: list tools return `{ items, hasMore }`; `limit` defaults to 20, max 100.
- **SQLite snapshot (`export_notebase`)**: `export_notebase({ id })` (`readOnlyHint: true`) exports one owned notebase (`notebase`, `notebase_columns`, `notebase_rows`, `card_templates`, `cards`, `revlogs`; `PRAGMA user_version` `1`/`2`, Unix ms timestamps, `0`/`1` booleans, JSON text where empty `cells` keys may be omitted) as `{ url, expiresAt, byteSize }` (`url` is an R2 presigned `GET` valid 15 min, raw `.sqlite` or `.sqlite.gz`; R2 object expires in 24 h; download atomically with `curl -fsSL --retry 2 --retry-all-errors`, decompressing gzip if needed, to `<course-or-hub>/.cache/readfrog/<notebase_id>.sqlite` when `¬OneOff ∧ WorkspaceWritable`—auto-ensuring `.gitignore` ignores `.cache/readfrog/`, `*.sqlite`, `*.sqlite.gz`, `*.sqlite3`, `*.sqlite-*` in Git repos—or `${TMPDIR:-/tmp}/readfrog-study-cache-<uid>/` on `OneOff ∨ ¬WorkspaceWritable`, verifying non-symlink current-uid ownership and `0700` mode after `mkdir` or falling back to `mktemp -d`, retaining for **7 days**). One export runs per user at a time (`NOTEBASE_EXPORT_IN_PROGRESS` `409` on another notebase; `NOTEBASE_EXPORT_NOT_READY` `409` after 45 s continues in background—re-call the same `id` within 15 min). Setup and template edits still use `list_notebases`, `get_notebase_schema`, and `list_card_templates` for live `updatedAt` timestamps.
- **Call budget**: Free accounts get 10 tool calls per day, Pro 50 (the first `{ requestState }`-only confirmation of `upload_media` is uncounted, so a two-step upload costs 1 call). Plan calls; the new-notebase flow takes about 6.
- **Scopes**: setup needs `notebases:write` and `card_templates:write`; notes need `notes:write` and `notes:read`, and `upload_media` and `get_media` need them, respectively. `list_cards` and `get_card` need both `notes:read` and `study:read`; `export_notebase` reuses the 4 read scopes (`notebases:read`, `notes:read`, `card_templates:read`, `study:read`). `update_study_settings`, `set_notebase_sleep`, `set_card_suspended`, `set_card_buried`, and user-requested `record_review` / `undo_review` need `study:write`. `whoami` needs account access.

## 2. Existing Notebase

1. Read `get_notebase_schema` (`id`), `list_card_templates` (`notebaseId`), and `get_card_template` for the current layout.
2. Show the columns and current card face, and map available columns onto `[readfrog.field_map]` roles (omit roles with no column).
3. Propose fixes in the same message: a `Source` column if missing (`create_notebase_field`, `config: { "type": "string" }`), and the golden template (§4) if no template fits.
4. Bind and apply only after the user confirms.

## 3. New Notebase (7 Columns)

| Role (`field_map`) | EN | ZH-CN | Content |
| :- | :- | :- | :- |
| `concept` (primary, first) | Concept | 知识点 | Atomic concept title, e.g. `24-02a Modus Tollens` |
| `question` | Question | 问题 | Single-question, unambiguous prompt (no multi-ask or list/taxonomy essays) |
| `answer` | Answer | 答案 | One fact in a 3–5 s minimal ~1-line answer (word, short phrase, formula, or conclusion) |
| `explanation` | Explanation | 讲解 | Line 1 `Rubric: ` / `判分要点：` satisfied by `Answer` verbatim (no extra list/proof demands), then `\n` collapsed reasoning/taxonomy lines |
| `example` | Example | 例子 | Worked example or counterexample |
| `lesson` | Lesson | 课次 | Lesson label, e.g. `24｜Derived Rules` |
| `source` | Source | 来源 | Standalone citation: book + chapter/page, URL, paper section, or note path |

All seven default to `string` fields. For fill-in-the-blank courses, make `Question` a `clozeText` field (or add a `clozeText` column shown on the front) and keep the single `type: "basic"` template (`∀nb ∈ SetupNotebases: |Templates(nb)| = 1`, where `SetupNotebases` = notebases this guide sets up): `config.type` only accepts `"basic"`, and a second template duplicates every note's cards. A note with `{{cN::…}}` gets one card per `cN`; a note without clozes gets one regular card (see `get_card_template_guide`).

Sequence, after the user confirms the table and UI preview (§5):

1. `get_card_template_guide` (once per session).
2. `create_notebase`, all columns in one call, Concept first. Generate a fresh UUID for each `id`; those UUIDs are the field IDs:
   ```json
   { "name": "Linear Algebra", "options": { "initialColumns": [
     { "id": "<uuid-1>", "name": "Concept", "config": { "type": "string" } },
     { "id": "<uuid-2>", "name": "Question", "config": { "type": "string" } },
     { "id": "<uuid-3>", "name": "Answer", "config": { "type": "string" } },
     { "id": "<uuid-4>", "name": "Explanation", "config": { "type": "string" } },
     { "id": "<uuid-5>", "name": "Example", "config": { "type": "string" } },
     { "id": "<uuid-6>", "name": "Lesson", "config": { "type": "string" } },
     { "id": "<uuid-7>", "name": "Source", "config": { "type": "string" } }
   ] } }
   ```
3. `list_card_templates`. If a default template appeared, change it with `update_card_template` in step 5 instead of creating a new one.
4. `preview_card_template` (`notebaseId`, `config`). This is a lint check, not a UI: it returns both faces as plain text, rendered on the first note (empty on a new notebase), plus `problems`. Fix the layout until `problems` is empty.
5. `create_card_template` (`notebaseId`, `name`, `config`), then write `notebase_id`, `template_ids`, and `field_map` into `course.toml`.

## 4. Golden Card Template

Config: `{ "type": "basic", "front": { "layout": "<front>" }, "back": { "layout": "<back>" } }`. Replace `<*_field_id>` with real IDs. Localize the visible labels (`Core Answer` / `核心答案`, `Passing Criteria` / `判分要点`, `Explanation · Why` / `讲解 · 为什么`, `Example` / `例子`, `Concept & Source` / `知识点与来源`). The rubric check matches `"Rubric: "` (`slice: 0, 8`) and `"判分要点："` (`slice: 0, 5`).

Front:

```html
<style>.study-card{max-width:720px;margin:auto;text-align:left;line-height:1.65;overflow-wrap:anywhere}.study-meta{font-size:12px;color:var(--rf-muted-foreground);margin-bottom:12px}.study-question{font-size:21px;line-height:1.6;white-space:pre-wrap}@media(max-width:600px){.study-meta{margin-bottom:6px}.study-question{font-size:18px;line-height:1.55}}</style><div class="study-card"><div class="study-meta">{{ ["<lesson_field_id>"] }}</div><div class="study-question">{{ ["<question_field_id>"] | math }}</div></div>
```

Back: `--rf-*` theme tokens, `| math` rendering, an accented rubric box for self-grading, `<details>` for the rest, and 44px tap targets on mobile:

```html
<style>
.study-card{max-width:640px;margin:auto;text-align:left;color:var(--rf-popover-foreground);line-height:1.8;overflow-wrap:anywhere}
.study-label{margin-bottom:8px;font-size:12px;color:var(--rf-muted-foreground)}
.study-answer{margin:0;font-size:21px;font-weight:650;line-height:1.7;white-space:pre-wrap;text-decoration:none}
.study-check{margin-top:20px;padding:12px 16px;border-left:3px solid var(--rf-accent);border-radius:6px;background:var(--rf-muted);font-size:15px}
.study-check p{margin:0}
.study-card details{margin-top:16px;border-top:1px solid var(--rf-border);padding-top:14px;font-size:15px}
.study-card summary{cursor:pointer;font-weight:600}
.study-card summary:focus-visible{outline:2px solid var(--rf-ring);outline-offset:4px;border-radius:4px}
.study-card ul{margin:12px 0 0;padding-left:22px}
.study-card li+li{margin-top:10px}
.study-example{margin-top:12px;padding:12px 16px;background:var(--rf-muted);border-radius:8px;white-space:pre-wrap}
.study-source{margin:12px 0 0;font-size:13px;color:var(--rf-muted-foreground);white-space:pre-wrap}
@media(max-width:600px){.study-card{line-height:1.65}.study-label{margin-bottom:4px}.study-answer{font-size:18px;line-height:1.6}.study-check{margin-top:12px;padding:10px 12px}.study-card details{margin-top:8px;padding-top:0}.study-card summary{min-height:44px;box-sizing:border-box;padding:10px 0;line-height:24px}.study-card ul{margin-top:4px}.study-example{margin-top:4px;padding:10px 12px}}
</style>
<div class="study-card">
  <div class="study-label">Core Answer</div>
  <p class="study-answer">{{ ["<answer_field_id>"] | math }}</p>
  {% assign explanation = ["<explanation_field_id>"] | lines %}
  {% assign detail_count = 0 %}
  {% for line in explanation %}
    {% assign prefix_en = line | slice: 0, 8 %}
    {% assign prefix_zh = line | slice: 0, 5 %}
    {% if prefix_en == "Rubric: " %}
      <div class="study-check">
        <div class="study-label">Passing Criteria</div>
        <p>{{ line | remove_first: "Rubric: " | math }}</p>
      </div>
    {% elsif prefix_zh == "判分要点：" %}
      <div class="study-check">
        <div class="study-label">判分要点</div>
        <p>{{ line | remove_first: "判分要点：" | math }}</p>
      </div>
    {% else %}
      {% assign detail_count = detail_count | plus: 1 %}
    {% endif %}
  {% endfor %}
  {% if detail_count > 0 %}
    <details>
      <summary>Explanation · Why</summary>
      <ul>
        {% for line in explanation %}
          {% assign prefix_en = line | slice: 0, 8 %}
          {% assign prefix_zh = line | slice: 0, 5 %}
          {% unless prefix_en == "Rubric: " or prefix_zh == "判分要点：" %}
            <li>{{ line | math }}</li>
          {% endunless %}
        {% endfor %}
      </ul>
    </details>
  {% endif %}
  {% if ["<example_field_id>"] != blank %}
    <details>
      <summary>Example</summary>
      <div class="study-example">{{ ["<example_field_id>"] | math }}</div>
    </details>
  {% endif %}
  {% if ["<concept_field_id>"] != blank or ["<source_field_id>"] != blank %}
    <details>
      <summary>Concept & Source</summary>
      {% if ["<concept_field_id>"] != blank %}
        <p class="study-source">{{ ["<concept_field_id>"] | math }}</p>
      {% endif %}
      {% if ["<source_field_id>"] != blank %}
        <p class="study-source">{{ ["<source_field_id>"] | math }}</p>
      {% endif %}
    </details>
  {% endif %}
</div>
```

If the user wants faces editable without code on Read Frog Web, use a columns face instead (`{ "columns": [...], "style": "headline" | "list" | "compact" }`).

### Optional Media Fields (`audio` / `image`, Beta)

For listening, pronunciation, or diagram cards, add a column with `create_notebase_field` (or `initialColumns`), `config: { "type": "audio" }` or `{ "type": "image" }`, and store its ID as `audio` / `image` in `[readfrog.field_map]`.

- **Beta**: creating `audio` / `image` columns and calling `upload_media` need media beta access; on `MEDIA_BETA_RESTRICTED`, keep the course text-only and carry on with setup. Reading with `get_media` is never beta-gated.
- **Upload & read**: agents with a shell (`curl`) upload local files with `upload_media`, which normally returns `status: "ready"` with `rf://media/<id>` on Step 1 SHA-256 deduplication or Step 2 confirmation (never poll `get_media`; on `status: "processing"`, queue the local path per `study-session` flashcard guide §5; handle `status: "failed"` via `asset.failureCode`); shell-less clients have the user upload on Read Frog Web. Read existing remote media with `get_media` (`includeInlineContent: false` unless you need to see an image), and never invent an `rf://media/<id>`. Protocol, limits, and cell format: `study-session` flashcard guide §5.
- **Template**: keep the single `type: "basic"` template. When its front shows the media field, each `clozes[].groups` number becomes a `cN` card, and a note without groups gets one default card. Wrap each media expression and its container in `{% if ["<media_field_id>"] != blank %}…{% endif %}` (`∀f ∈ MediaFields: Renders(f) → BlankGuarded(f)`, where `MediaFields` = the `audio` and `image` columns) so text-only notes in a mixed notebase render no empty container.
  - Front: `{% if ["<media_field_id>"] != blank %}{{ ["<media_field_id>"] | media }}{% endif %}` (a play button or image; a `cN` card covers its segments or regions, with their hints).
  - Back: `{% if ["<media_field_id>"] != blank %}{{ ["<media_field_id>"] | media: true }}{% endif %}` (plays on flip, outlines the answer).
  - Copy the `.rf-media*` styles from `get_card_template_guide`.

## 5. UI Preview for the User

`preview_card_template` cannot show the UI. To show it, render the golden layout yourself with sample values for one realistic card. Define fallback values for the `--rf-*` tokens, which only exist inside Read Frog. Show Front and Back:

- Orca: when Orca's `chat-scratch` directory (the `Inline visuals` note path, else `ORCA_CHAT_SCRATCH_DIR` queried alone—never run bare `env`/`printenv` dumps) is set and writable, write `<name>-<4hex>.html` there and emit `::orca-visual{file="<name>-<4hex>.html" title="..."}`; otherwise fall back to a browser preview or Markdown mockup.
- Claude / Codex / Antigravity: an HTML artifact or browser preview.
- CLI: a Markdown Front/Back mockup.

## 6. Destructive Operations

State the exact blast radius and get explicit approval first:

| Call | Removes |
| :- | :- |
| `delete_notebase` | Fields, notes, templates, cards, and review history |
| `delete_card_template` | That template's cards and their review history (notes stay) |
| `delete_notes` | The notes, their cards, and review history |
| `delete_notebase_field` | That field's values in every note (no cards or history). Primary fields and fields a template references cannot be deleted |
| Removing or renumbering cloze groups via `update_notes` (text `{{cN::…}}` or media `clozes[].groups`; clearing or replacing a media cell without keeping its groups removes them) | That `cN` card and its review history once group `N` is gone from every source field (and annotation) rendered on that template's front (renumbering moves history onto another prompt) |
