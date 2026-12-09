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
- Media cloze (`clozes[].groups` in an `audio` / `image` cell, §5) shares one numbering with the note's text groups and binds `cN` the same way. Clearing (`null`) a media cell or dropping a number from `clozes[].groups` deletes card `cN` (and its history) once group `N` is gone from every source field (and annotation) rendered on that template's front.

## 4. Write Sequence

1. **Schema**: use `field_map` from `course.toml`. Call `get_notebase_schema` only if the map is missing or a write fails on a field.
2. **Deduplicate**: run one `list_notes` (`notebaseId`, `query` of at least 2 characters on the key term; a literal, case-insensitive substring match over string fields).
3. **Create**: send one `create_notes` call per lesson (`notebaseId`, `rows`: 1–50 items of `{ "cells": { "<field_id>": "<value>" } }`). Do not send an `origin` key. New notes immediately generate cards from the existing templates.
4. **Report**: show a short table (`#`, Concept, prompt summary, Lesson).
5. **Edits**: `update_notes` merges cells (`null` clears one) and needs each note's `expectedUpdatedAt`. Fixing a typo or filling a blank cell is fine. Removing or renumbering cloze groups needs confirmation (§3).

Pending notes: when `upload_media` or `create_notes` fails (not connected, auth failed, out of calls, missing `notes:write`), or an upload is still `processing` at wrap-up, append the rows to `notes/readfrog-pending.md` as a dated block with the target `notebase_id` and the cells keyed by field ID (by `field_map` role while no notebase is bound). For a pending media cell without a `ready` `rf://media/<id>` yet, always record the local file path, plus the `assetId` only if the upload reached `processing`; never fabricate a URI. An unconfirmed `upload_url_issued` asset is cleaned up after about 25 minutes, and an expired `requestState` cannot be confirmed. On flush, call `get_media({ id: assetId, includeInlineContent: false })`: once `ready`, write only its returned `uri` (`rf://media/<id>`, never the bare `assetId`) into `src`; while still `processing`, keep the row pending; when `failed`, missing, or no `assetId` was recorded, upload again from the local path (§5). At the next session start with Read Frog reachable, resolve any pending media, deduplicate, `create_notes`, then delete the flushed block. Never drop notes silently.

## 5. Media Cards (`audio` / `image`, Beta)

Column and template setup lives in `study-plan`. Creating `audio` / `image` fields and calling `upload_media` require media beta access (`MEDIA_BETA_RESTRICTED` otherwise → fall back to text-only cards); reading existing assets with `get_media` (`notes:read`) is **never** beta-gated.

### Uploading Local Files (`upload_media`, `notes:write`)

File bytes never pass through MCP (no base64, no server-side URL fetch, no MCP resource). Only agents with a shell capable of running `curl` (e.g., Claude Code, Codex CLI, `agy`) can upload via MCP. A chat-only client without a shell cannot run the `PUT` step: if the account has media access, ask the user to upload on Read Frog Web (or a signed-in browser picker); otherwise keep cards text-only.

- **Supported types & limits** (map `.jpg` → `image/jpeg`, `.mp3` → `audio/mpeg`, `.m4a` → `audio/mp4`, `.ogg` / `.opus` → `audio/ogg`):
  - Images: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/avif` up to **10 MiB**; `image/svg+xml` up to **1 MiB**.
  - Audio: `audio/mpeg`, `audio/mp4`, `audio/wav`, `audio/ogg`, `audio/webm` up to **25 MiB** and **10 minutes**.
- **Step 1 — Request**: compute exact `byteSize` (`wc -c < file`; PowerShell: `(Get-Item -LiteralPath '<file>').Length`) and lowercase hex `sha256` (`shasum -a 256 file` or `sha256sum file`; PowerShell: `(Get-FileHash -LiteralPath '<file>' -Algorithm SHA256).Hash.ToLower()`), then call `upload_media({ contentType, byteSize, sha256 })`.
  - **Deduplicated**: if the account already has that file (same SHA-256 and kind), Step 1 returns `status: "ready"` with `asset` immediately—skip the `PUT` and Step 2.
  - **Upload URL issued**: otherwise returns `status: "upload_url_issued"`, `assetId`, `requestState` (valid **20 min**), and `upload: { method: "PUT", url, headers, expiresAt }` (valid **15 min**). Before `expiresAt`, send the raw file bytes via shell with the **exact** `upload.headers`, retrying transient TLS/proxy drops (e.g. `SSL_ERROR_SYSCALL`) with time for retries and the final attempt. For example, with more than 780 seconds remaining:
    `curl --fail --retry 3 --retry-all-errors --connect-timeout 15 --max-time 180 --retry-max-time 600 -H "Content-Type: <type>" -T <file> "<upload.url>"`
    In Windows PowerShell (`curl` is an `Invoke-WebRequest` alias in 5.1), use `curl.exe` instead of `curl` with the same flags and double-quoted `"<upload.url>"`.
- **Step 2 — Confirm**: call `upload_media({ requestState })` **alone** (no other arguments). The first `{ requestState }`-only confirmation is **not** counted against the daily MCP call limit (so a two-step upload costs 1 call, even if Step 1 used the last daily call), whereas repeats, invalid/expired states, or calls with extra arguments are counted. Waits up to 15 s for validation and returns `status`:
  - `"ready"`: write `asset.uri` (`rf://media/<id>`) into the cell.
  - `"processing"`: still validating; check later with `get_media({ id: assetId, includeInlineContent: false })` and, once `ready`, copy its `uri` into the cell (if wrap-up ends first, queue it per §4 Pending notes).
  - `"failed"`: inspect `asset.failureCode` and do not reference the asset.
- **Re-encoding**: stored assets are re-encoded (e.g., AVIF → `image/webp`, MP3 → `audio/mp4`), so stored `contentType` and `fileByteSize` may differ from the uploaded file.

### Reading & Inspecting Media (`get_media`, `notes:read`)

- **Input**: `{ id, includeInlineContent? }`, where `id` accepts either a bare asset UUID or `rf://media/<id>`, and `includeInlineContent` defaults to `true`.
- **Output**: `id`, `uri` (`rf://media/<id>`, the value to copy into a cell), `status` (`pending | processing | ready | failed`), `failureCode`, `createdAt`, `contentType`, `fileByteSize`, `metadata` (image `width` / `height`, audio `durationMs`), `downloadUrl` (signed `GET` needing no credentials, only when `ready`), `downloadUrlExpiresAt`, and `inlined` (`boolean`).
- **Inline behavior** (when `status === "ready"` and `includeInlineContent` is not `false`): raster images (`image/jpeg`, `image/png`, `image/webp`, `image/gif`) up to **700 KB** (`700_000` bytes) and **2000 px** on the longer side are attached as an image block; `image/svg+xml` up to **64 KiB** (`65,536` bytes) is attached as text markup; audio and larger images are never attached inline (`inlined: false`—use `downloadUrl`). An eligible file can still return `inlined: false` when reading its bytes fails; fall back to `downloadUrl`.
- **Context hygiene**: pass `includeInlineContent: false` whenever polling `processing` status, reading audio `durationMs` (e.g., to bound cloze `range`), checking dimensions, or fetching `downloadUrl` without needing visual inspection—attached image blocks remain in conversation history on every later turn. Keep `true` when viewing a diagram or card image to write clozes or diagnose lapses.

### Cell Format & Card Shapes

A media cell in `create_notes` or `update_notes` must name an owned `ready` asset of matching kind (`audio` vs `image`; non-ready or mismatched assets fail with `CELL_VALIDATION_FAILED`) with **unescaped** slashes (`"rf://media/<id>"`, never `"rf:\/\/media/<id>"`, which breaks reference tracking so cleanup can delete the file). Plain-text card views (`list_cards`, `get_card`, `preview_card_template`) render media as `[image: <description>]` or `[audio]`; read `get_note` + `get_media` to inspect the asset itself. When editing `description` or `clozes` on an existing note without replacing its file, **keep `src` verbatim**. An audio cell:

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

An image cloze has `region: { x, y, width, height }` (normalized fractions of the image: `0 ≤ x`, `0 ≤ y`, `width > 0`, `height > 0`, `x + width ≤ 1`, `y + height ≤ 1`) in place of `range`; full unmasked media uses `"clozes": []`. For a newly generated teaching scene ([interactive-visuals.md](./interactive-visuals.md) §1) when the notebase already has an `image` column (never add columns unasked; keep the Read Frog Web upload fallback for shell-less clients), upload the raw **zero-text base image** via `upload_media`—never a screenshot of a labeled HTML/SVG overlay—and reuse its ready `rf://media/<id>` across notes or `c1`/`c2` groups. Visually inspect the final image before authoring, modifying, or re-basing any `clozes[].region` onto a new `src` (locally, or via `get_media`—noting `includeInlineContent: true` still omits inline attachment for audio and images over 700 KB or 2000 px) and keep recall context unambiguous. When unable to inspect the image, only **new** cards (or an existing note whose image cell was previously empty) may fall back to unmasked `"clozes": []` (if independently answerable) or text-only—on an existing non-empty image cell, keep `src` and every existing cloze's `groups` and `region` unchanged (allowing `hint`-only edits; removing or renumbering groups still requires explicit confirmation, §3).

Media rules (`UploadCalls`, `GetMediaCalls` = this session's `upload_media`, `get_media` calls; `PutCmds` = this session's shell commands that attempt to upload files to an `upload_media` `upload.url`; `MediaCells` = non-null `audio` / `image` cells written by `create_notes` or `update_notes`):

- **Upload shape** (`∀u ∈ UploadCalls: ShellCapable ∧ ¬BetaRestrictedBefore(u) ∧ (Step1(u) ∨ Step2(u)) ∧ ¬(Step1(u) ∧ Step2(u)) ∧ (Step1(u) → ExactFileMeta(u)) ∧ (Step2(u) → PutSucceeded(u) ∧ StateAlone(u))`, where `ShellCapable` = the host can run `curl` / `curl.exe`; `BetaRestrictedBefore(u)` = a call to this account made before `u` returned `MEDIA_BETA_RESTRICTED`; `Step1(u)` / `Step2(u)` = `u` passes `contentType` / `requestState`; `ExactFileMeta(u)` = `u` passes the file's exact `byteSize`, lowercase-hex `sha256`, and a supported `contentType` within limits; `PutSucceeded(u)` = the signed `PUT` with exact `upload.headers` succeeded before `expiresAt`; `StateAlone(u)` = `u` passes only `requestState`): file bytes never pass through MCP.
- **Presigned PUT** (`∀s ∈ PutCmds: Retried(s) ∧ TimeBounded(s)`, where `Retried(s)` = `s` runs `curl` / `curl.exe` (`curl.exe` in Windows PowerShell 5.1) with `--fail`, `-T <file>`, the exact `upload.headers`, and `--retry 3 --retry-all-errors`; `TimeBounded(s)` = `s` sets `--connect-timeout` and a per-attempt `--max-time` and a positive `--retry-max-time` whose sum with `--max-time` is less than the time remaining until the URL's `expiresAt`): retry transient TLS/proxy drops within the signed URL window.
- **Inline hygiene** (`∀g ∈ GetMediaCalls: ¬NeedsVisual(g) → ¬InlineContent(g)`, where `NeedsVisual(g)` = `g` is for looking at an image or its SVG markup, and `InlineContent(g)` = `g` does not pass `includeInlineContent: false`): pass `false` for status polls, audio, metadata, and `downloadUrl`.
- **Cell validity** (`(∀c ∈ MediaCells: ReadyOwnedKind(c) ∧ UnescapedURI(c) ∧ (clozes(c) ≠ [] → ¬RevealsAnswer(c))) ∧ (∀c ∈ MetaOnlyEdits: src(c) = prev_src(c))`, where `src(c)`, `clozes(c)` = `c`'s `src` and `clozes`; `prev_src(c)` = the prior `src` of the cell `c` replaces on an existing note, or `null` when the note is new or that media cell was previously empty; `ReadyOwnedKind(c)` = `src` names the user's `ready` asset of the cell's kind; `UnescapedURI(c)` = `src` is the literal `rf://media/<id>` copied from an `upload_media` or `get_media` result or the note; `MetaOnlyEdits` = cells in `MediaCells` updating only an existing non-empty cell's `description` or `clozes`; `RevealsAnswer(c)` = `description` leaks a masked answer): never write an unready, escaped, or invented `rf://media/<id>`.
- **Image base & region bounds** (`∀c ∈ ImageCells: (FromGeneratedScene(c) → RawZeroTextBase(c)) ∧ (∀r ∈ Regions(c): ValidRegion(r)) ∧ (WritesNewOrChangedRegion(c) → FinalImageInspected(c)) ∧ (ExistingNoteEdit(c) ∧ prev_src(c) ≠ null ∧ ¬FinalImageInspected(c) → src(c) = prev_src(c) ∧ PreservesExistingClozes(c))`, where `ImageCells` = `image` cells in `MediaCells`; `FromGeneratedScene(c)` = `src(c)` comes from a scene image generated this session; `RawZeroTextBase(c)` = `src(c)` uploads or reuses the raw zero-text base file rather than a labeled overlay capture; `Regions(c) = {z.region | z ∈ clozes(c)}`; `ValidRegion(r)` = `0 ≤ r.x ∧ 0 ≤ r.y ∧ r.width > 0 ∧ r.height > 0 ∧ r.x + r.width ≤ 1 ∧ r.y + r.height ≤ 1`; `ExistingNoteEdit(c)` = `c` is written via `update_notes` on an existing note; `WritesNewOrChangedRegion(c)` = `c` creates or modifies a `clozes[].region`, or `ExistingNoteEdit(c) ∧ src(c) ≠ prev_src(c) ∧ Regions(c) ≠ ∅`; `FinalImageInspected(c)` = the agent visually inspected `src(c)`'s final image in this session; `PreservesExistingClozes(c)` = `clozes(c)` keeps every existing cloze entry with its `groups` and `region` unchanged, allowing `hint`-only edits): upload raw zero-text bases, verify `[0, 1]` occlusion boxes visually against the final image (including when re-basing onto a new `src`), and on existing non-empty image cells keep `src` plus existing `groups` and `region` values unchanged when an image cannot be inspected.

Pick the card shape that fits the fact:

1. **Media cloze (`c1`; `c1` + `c2` at most, for a tightly coupled pair)**: recall one word form, particle, or part in real speech or a picture. `Question` follows §2; `description` gives the scene only and **never reveals the masked answer**; `clozes[].hint` states the constraint that leaves one answer. Never pair a whole-rule text prompt with a one-word audio blank on one card.
2. **Full media (`clozes: []`)**: pitch-accent contrasts, shadowing, listening comprehension, or whole-scene zero-text illustrations whose prompt tests one unambiguous fact without masking a sub-region.
3. **Text only (media cell empty)**: classification rules and syntax contrasts.
