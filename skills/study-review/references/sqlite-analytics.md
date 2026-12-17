# On-Demand SQLite Analytics (`export_notebase`)

Use `export_notebase` for read-only bulk analysis of `notebase`, `notebase_rows`, `cards`, and `revlogs` in milliseconds locally—never paginating dozens of `list_*` calls, and never blocking routine lesson starts.

## 1. Contract, Trigger Gate & Error Handling

- **Tool**: `export_notebase({ id: "<notebaseId UUID>" })` (`readOnlyHint: true`). Exports one owned notebase per call.
- **Scopes**: reuses the 4 existing read scopes—`notebases:read`, `notes:read`, `card_templates:read`, and `study:read` (no extra scope).
- **Output**: `{ url, expiresAt, byteSize }`, where `url` is an unauthenticated R2 presigned `GET` link valid for **15 minutes** (the R2 object—raw `.sqlite` or gzip-compressed `.sqlite.gz`—expires after **24 hours**; always decompress `.sqlite.gz` / gzip payloads before caching as `<notebase_id>.sqlite`).
- **On-demand only**: trigger **only** for `study-review` §1 diagnosis, mid-lesson repeated-miss / prerequisite troubleshooting, or `§4` priority-slice selection when a deck exceeds one `list_cards` page (`> 100`) or needs `due_at` / `lapses` ranking—never for normal `study-session` starts, `study-plan` setup, or write-path card deduplication (which uses live `list_notes`).
- **Concurrency & status codes** (1 active export per user account):
  - Same `id` called again while running shares the in-flight job; a **different** `id` returns `NOTEBASE_EXPORT_IN_PROGRESS` (`409`), so serialize exports across notebases in a hub.
  - Large decks taking `> 45 s` return `NOTEBASE_EXPORT_NOT_READY` (`409`) while continuing in the background: wait `5–10 s` and re-call `export_notebase({ id })` within **15 minutes** to claim `{ url, expiresAt, byteSize }`—never switch to multi-page `list_*` loops.
  - On `NOTEBASE_NOT_FOUND`, `NOTEBASE_EXPORT_UNAVAILABLE` (`503`), missing scope, exhausted daily calls, offline state, or hosts without shell + `sqlite3` (or Python `sqlite3`), note it in one line and fall back to `get_study_stats` + single-page `list_review_history` (`limit: 100`) + `list_cards` (`limit: 100`), or local `mistakes/` and `notes/`.

## 2. 7-Day Local Cache, `.gitignore` Guard & Presigned Download

Keep downloaded `.sqlite` snapshots for **7 days (`7d`)** so large decks (`40–50 MB`) are not re-downloaded across days, placing them in the course/hub folder first so learners can inspect or delete the cache directly while keeping Git clean:

- **Cache directory priority**:
  1. **Primary (`¬OneOff ∧ WorkspaceWritable`)**: `<course-or-hub>/.cache/readfrog/` (use `<hub>/.cache/readfrog/` in a multi-course hub so sibling courses share one cache, or `<course>/.cache/readfrog/` in a single-course folder; created lazily on first download). Inside a Git repository, check `.gitignore` **before** writing and append `.cache/readfrog/`, `*.sqlite`, `*.sqlite.gz`, `*.sqlite3`, and `*.sqlite-*` if not already ignored; never pass `.cache/` or `*.sqlite*` to `git add`.
  2. **Fallback (`OneOff ∨ ¬WorkspaceWritable`)**: `${TMPDIR:-/tmp}/readfrog-study-cache-$(id -u)/` — after `mkdir -p -m 700`, verify it is a real directory (not a symlink) owned by current `$(id -u)` and enforce `chmod 0700` (`find "$CACHE_DIR" -maxdepth 0 -type d -user "$(id -u)" -perm 0700`), falling back to `mktemp -d "${TMPDIR:-/tmp}/readfrog-study-cache.XXXXXX"` when ownership or `0700` verification fails (Windows PowerShell: `Join-Path ([IO.Path]::GetTempPath()) "readfrog-study-cache-$env:USERNAME"`)—never `~/.cache`, so the OS reclaims temporary files automatically while preserving `OneOff → ¬WritesWorkspace`.
- **Files** (keyed by `<notebase_id>`, no date suffix; prune cache files with `mtime > 7 days` on check):
  - `<notebase_id>.sqlite`
  - `<notebase_id>.meta.json` recording `{ notebaseId, exportedAt, byteSize, statsSnapshot, localWrites: { createdRowIds, updatedRowIds, deletedRowIds, reviewedCardIds } }`.
- **7-day default reuse**:
  - Reuse `<notebase_id>.sqlite` (`+ localWrites`) by default (`0` MCP calls) whenever it is **≤ 7 days old**—including across sessions and days for analytics, prerequisite checks, and `§4` slice ranking (write-path deduplication and `readfrog-pending.md` flushes always use live `list_notes`).
  - Re-download via `export_notebase({ id })` **only** when: (a) the user explicitly asks to refresh, (b) the cache is missing or **> 7 days old**, or (c) `study-review` §1 needs up-to-date cross-device review analytics and live `get_study_stats({ notebaseIds: [id] })` shows meaningful external changes beyond `localWrites`.
- **Atomic download with `.gitignore` guard, `.sqlite` / `.sqlite.gz` auto-decompression & retry** (R2 presigned links occasionally return a transient initial HTTP `400` right after signing; `gzip -t` detects `.sqlite.gz` by gzip magic bytes + CRC regardless of URL suffix; use `curl.exe` in Windows PowerShell 5.1; on any download or decompression failure, clean up `$DB.raw` / `$DB.part` and **report the failed refresh** in one line—never overwrite an existing cache with a stale `.part` file or silently query an old `$DB` as refreshed, stating the older snapshot's `exportedAt` if reusing a valid `≤ 7d` cache or falling back per §1 otherwise):
  ```sh
  # Primary (¬OneOff ∧ WorkspaceWritable; ROOT = hub root if in a hub, else course root):
  CACHE_DIR="$ROOT/.cache/readfrog"
  mkdir -p "$CACHE_DIR"
  if git -C "$ROOT" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    for pat in ".cache/readfrog/" "*.sqlite" "*.sqlite.gz" "*.sqlite3" "*.sqlite-*"; do
      grep -qxF "$pat" "$ROOT/.gitignore" 2>/dev/null || printf '%s\n' "$pat" >> "$ROOT/.gitignore"
    done
  fi
  # Fallback (OneOff ∨ ¬WorkspaceWritable — use instead of the primary block above):
  # TMP_BASE="${TMPDIR:-/tmp}"; TMP_BASE="${TMP_BASE%/}"
  # CACHE_DIR="${TMP_BASE:-/tmp}/readfrog-study-cache-$(id -u)"
  # mkdir -p -m 700 "$CACHE_DIR" 2>/dev/null || true
  # [ ! -L "$CACHE_DIR" ] && [ -d "$CACHE_DIR" ] && [ -O "$CACHE_DIR" ] && chmod 0700 "$CACHE_DIR" 2>/dev/null || true
  # [ -n "$(find "$CACHE_DIR" -maxdepth 0 -type d -user "$(id -u)" -perm 0700 2>/dev/null)" ] || CACHE_DIR="$(mktemp -d "${TMP_BASE:-/tmp}/readfrog-study-cache.XXXXXX")"

  find "$CACHE_DIR" -maxdepth 1 -type f -mtime +7 -delete 2>/dev/null || true
  DB="$CACHE_DIR/${NOTEBASE_ID}.sqlite"
  rm -f "$DB.raw" "$DB.part"
  if curl -fsSL --retry 2 --retry-all-errors --retry-delay 1 --connect-timeout 15 --max-time 180 \
       -o "$DB.raw" "$EXPORT_URL" &&
     { if gzip -t "$DB.raw" 2>/dev/null; then
         gzip -dc "$DB.raw" > "$DB.part" && rm -f "$DB.raw"
       else
         mv "$DB.raw" "$DB.part"
       fi; } &&
     mv "$DB.part" "$DB"; then
    : # fresh snapshot ready at "$DB"
  else
    rm -f "$DB.raw" "$DB.part"
    echo "Read Frog SQLite export download failed; do not treat stale cache as refreshed" >&2
    exit 1
  fi
  ```

## 3. Schema (`PRAGMA user_version` `1` / `2`)

All timestamps are **Unix milliseconds** (`INTEGER`), booleans are `0`/`1`, and JSON columns are `TEXT` (`user_version = 1` stores empty cells or `null`; `user_version = 2` may omit empty keys from `notebase_rows.cells`, so always wrap string/text `json_extract(cells, ...)` reads in `COALESCE(..., '')`). Always open read-only (`sqlite3 -readonly "$DB"` or Python `sqlite3.connect(f"file:{db}?mode=ro", uri=True)`):

| Table | Columns & Notes |
| :- | :- |
| `notebase` | `id, name, srs_new_per_day, srs_reviews_per_day, srs_desired_retention, srs_enable_short_term, srs_maximum_interval, srs_learning_steps, srs_relearning_steps, srs_leech_threshold, srs_enable_fuzz, srs_model_version, srs_weights, srs_sleeping_at, srs_sleep_source` |
| `notebase_columns` | `id, name, type, config` — `type ∈ {string, number, boolean, date, select, clozeText, image, audio}`; `select` option labels map by ID in `config.options`. |
| `notebase_rows` | `id, cells, created_at` — `cells` is `{ "<column_id>": value }` JSON (empty cells may be omitted in `user_version ≥ 2`; wrap text extractions in `COALESCE(json_extract(cells, '$."<col>"'), '')`); media cells store `{ "src": "rf://media/<id>", "description"?, "clozes": [...] }` (media binaries are not exported; use `get_media` only when inspecting remote media). |
| `card_templates` | `id, name, config, created_by` |
| `cards` | `id, notebase_row_id, template_id, variant_key, state, schedule_status, due_at, last_review_time, retention_days90, stability, stability_fast, difficulty, step, lapses, reps` (no pre-rendered HTML faces; join `notebase_rows` for raw fields, and call `get_card` / `list_cards` when rendered faces are needed for §4 review widgets). |
| `revlogs` | `card_id, review_time, review_rating, review_state, review_duration` — **`review_rating` is integer `1..4`** (`1` = Again, `2` = Hard, `3` = Good, `4` = Easy; never filter by string `'again'`); **`review_state` is integer `0..3`** (`0` = New, `1` = Learning, `2` = Review, `3` = Relearning); `review_duration` is ms. |

## 4. Diagnostic SQL Templates

Replace `:now_ms` with current Unix ms and `<concept_col>` / `<question_col>` / `<answer_col>` / `<lesson_col>` with UUIDs from `[readfrog.field_map]` (or `SELECT id, name, type FROM notebase_columns`):

```sql
-- 1) Deck queue & overdue snapshot
SELECT state, schedule_status, COUNT(*) AS cards,
       SUM(CASE WHEN due_at IS NOT NULL AND due_at <= :now_ms THEN 1 ELSE 0 END) AS due_now,
       SUM(CASE WHEN lapses >= 3 THEN 1 ELSE 0 END) AS high_lapse
FROM cards GROUP BY state, schedule_status;

-- 2) Rating distribution (1=Again, 2=Hard, 3=Good, 4=Easy) over recent window (:since_ms)
SELECT review_rating,
       CASE review_rating WHEN 1 THEN 'Again' WHEN 2 THEN 'Hard' WHEN 3 THEN 'Good' WHEN 4 THEN 'Easy' END AS label,
       COUNT(*) AS cnt,
       ROUND(100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (), 0), 1) AS pct
FROM revlogs WHERE review_time >= :since_ms GROUP BY review_rating ORDER BY review_rating;

-- 3) High-lapse / low-retention & fat-card candidates (COALESCE handles omitted empty cells)
SELECT c.id AS card_id, c.notebase_row_id AS note_id, c.lapses, c.reps,
       ROUND(c.retention_days90, 3) AS ret90, ROUND(c.stability, 2) AS stab,
       COALESCE(json_extract(r.cells, '$."<lesson_col>"'), '') AS lesson,
       COALESCE(json_extract(r.cells, '$."<concept_col>"'), '') AS concept,
       COALESCE(json_extract(r.cells, '$."<question_col>"'), '') AS question,
       COALESCE(json_extract(r.cells, '$."<answer_col>"'), '') AS answer,
       (instr(COALESCE(json_extract(r.cells, '$."<answer_col>"'), ''), char(10)) > 0
        OR length(COALESCE(json_extract(r.cells, '$."<answer_col>"'), '')) > 120) AS is_fat_candidate
FROM cards c
JOIN notebase_rows r ON r.id = c.notebase_row_id
WHERE c.lapses > 0 OR (c.reps > 0 AND c.retention_days90 < 0.80)
   OR instr(COALESCE(json_extract(r.cells, '$."<answer_col>"'), ''), char(10)) > 0
   OR length(COALESCE(json_extract(r.cells, '$."<answer_col>"'), '')) > 120
ORDER BY c.lapses DESC, c.retention_days90 ASC LIMIT 25;
```
