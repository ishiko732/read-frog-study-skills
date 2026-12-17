# Reminders & the No-Skip Rule

## 1. No-Skip Rule

`Sent ≠ Completed` (study-plan's **No-skip reminders** boundary): triggering or sending a reminder is never completion evidence, so no pointer moves past an unfinished item and three ignored or unpracticed runs all target the same item.

### Interactive course reminders (`course.toml`)

A scheduled run never advances `current_lesson` over an unfinished lesson. It reads `course.toml` and:

- `in_progress` → resume at `checkpoint`.
- `pending` → start the lesson.
- `done` or `skipped` (pointer not yet moved) → move `current_lesson` to the next `pending` or `in_progress` lesson in file order (`min_<(Unfinished)`); if none is left, run §4.
- **Unattended asset readiness (`[Scheduled study run]`)**: because no learner is waiting live at a spinner when a timer fires, a scheduled run whose `interactives/<current_lesson>-manifest.json` is missing (or unadapted to newer `active` `mistakes/`) prepares `current_lesson`'s modular interactive assets (`html`, `image`, `audio`, or `experiments/` `code_lab`) directly in Turn 1 and delivers Group 1's asset with the opening check, so Turn 2–N respond without lag once the learner replies.

Prompt for every scheduler (adapt the path and language; keep the `[Scheduled study run]` prefix so `study-session` distinguishes unattended runs from live cold starts):

```text
[Scheduled study run] Open <course-dir>/course.toml, load profile.md (in a hub, then <course-dir>/profile.md on top) and any active entries in mistakes/, then read interactives/<current_lesson>-manifest.json (if present) once course.toml resolves current_lesson. If current_lesson is "in_progress", greet me with the checkpoint and resume it; if "pending", start it interactively—preparing current_lesson's modular interactive assets in Turn 1 when uncached so follow-up turns respond immediately. Never move past current_lesson unless it is already "done" or "skipped". If no lesson is left, run study-review on the last 1–3 lessons and any active mistakes (if present) instead.
```

### Companion & external-execution tracks

Applies to push-style or auxiliary practice jobs whose practice happens outside the scheduled chat (e.g. daily speaking prompts for external Realtime Voice, or listening drills tracked in a companion state file such as `speaking/state.json`):

- **`Sent ≠ Completed`**: pushing a prompt may record send-idempotency metadata (`last_sent_date`, `last_sent_item`) to prevent duplicate same-day sends, but must **never** mark an item done without completion evidence or advance a `next_day` / `current_*` pointer past an unfinished item on trigger or send.
- **Verify completion first**: walk items in order past any locally marked completed or `skipped`. When completion is logged to a Read Frog notebase, check each remaining candidate with `list_notes` (`notebaseId`, `query` = that day or lesson label), keep only exact item matches, and cache confirmed completions locally until reaching the first unfinished item (or the end). If Read Frog is unreachable, an uncached item stays unfinished.
- **Pick `min_<(Unfinished)`**: send the earliest unfinished item—resending the last pushed item whenever it remains the earliest unfinished one. When no unfinished item remains, stop or report completion instead of inventing new items.

Prompt for companion / external-execution schedulers (adapt paths, notebase, and language):

```text
Open <track-state-path> (and <course-dir>/profile.md if present). If last_sent_date is today, stop. Walk items in order past any locally marked completed or skipped; if completion is logged to Read Frog (<notebase_id>), check list_notes for an exact card match on each remaining item, caching confirmed completions locally, until reaching the first unfinished item (if Read Frog is offline or no card matches, it is unfinished). If no unfinished item remains, stop or report completion without inventing new items. Otherwise send that earliest unfinished item (even if already sent on an earlier day), and on send update only last_sent_date and last_sent_item—never mark the sent item completed or advance a pointer past it.
```

## 2. Cadence

Offer: daily (e.g. 20:30), weekdays, every other day, custom cron, or manual only (`providers.schedule = "manual"`). In cron, every other day is `30 20 */2 * *`. That matches odd days of the month, so it resets at month boundaries (the 31st is followed by the 1st). Use a weekday list such as `30 20 * * 1,3,5` when strict spacing matters.

## 3. Hosts

### Orca (`providers.schedule = "orca"`)

Run from the course workspace; with no `--repo` or `--workspace`, Orca uses the current worktree:

```sh
orca automations create \
  --name "Study: <Course Title>" \
  --trigger daily --time 20:30 \
  --prompt "<prompt from §1>" \
  --provider <agent id, e.g. claude or codex> \
  --reuse-session \
  --precheck "grep -qE 'status = \"pending\"|status = \"in_progress\"|phase = \"consolidating\"' <course-dir>/course.toml" \
  --json
```

`--trigger` also accepts a 5-field cron. The precheck skips runs once nothing is left to learn or consolidate (exit 0 continues, anything else skips as `skipped_precheck`). In a hub, `<course-dir>` is `<course-slug>`; a wrong path makes every run skip silently.

**Orca Bot** (`∀a ∈ BotReminders: ∀p ∈ WorkspacePaths(a): IsAbsolute(p)`, where `BotReminders` = reminders created with `--bot`, and `WorkspacePaths(a)` = workspace paths such as `<course-dir>` and `<track-state-path>` in `a`'s `--prompt` and `--precheck`): replace `--provider` and `--reuse-session` with `--bot <bot-name>`. A bot runs in `~/.orca/bots/<bot-name>`, not the course workspace, so every workspace path must be absolute: a relative precheck path makes `grep` exit 2 and every run skips as `skipped_precheck`, and a relative prompt path sends the agent to the wrong folder.

### Codex (`providers.schedule = "codex"`)

Create a recurring automation in the Codex app pointed at the course folder, using the §1 prompt. If that is not possible from the shell, print the title, schedule, folder, and prompt for the user to paste.

### Claude Code (`providers.schedule = "claude"`)

`/schedule` creates a cloud routine that runs against the remote Git repository, not this machine. It only sees progress that has been pushed, so use it only if the user agrees to push course progress. Otherwise offer `manual` with a calendar reminder.

### Antigravity (`providers.schedule = "antigravity"`)

In the course workspace, create a recurring schedule via `/schedule`, the Antigravity 2.0 **Scheduled Tasks** panel, or the agent's `schedule` tool (5-field `CronExpression`, `IsDaemon: true`, and the §1 No-Skip `Prompt`). Unlike Claude Code's cloud routine, it runs locally against the workspace without requiring `git push`, though Antigravity must stay running on this machine.

### Manual (`providers.schedule = "manual"`)

No scheduler. On request, write a `.ics` reminder whose description holds the §1 prompt.

## 4. Course End (two stages)

Find the Orca automation ID under `Study: <Course Title>` in `orca automations list --json`.

1. **Consolidate**: when no lesson is `pending` or `in_progress`, set `phase = "consolidating"` and keep the reminder. Offer a lower cadence (every other day or weekly; Orca: `orca automations edit <id> --trigger "<cron>"`). The §1 prompt already switches runs to `study-review`.
2. **Complete**: when no lesson is `pending` or `in_progress` and the final 1–3 lessons (`min(3, |Lessons|)`) have consolidation pass evidence with no unresolved `active` mistakes (an absent log or offline Read Frog alone is not pass evidence), or the user explicitly ends the course (remaining lessons → `skipped`), set `phase = "completed"` and ask whether to stop the reminder. Orca: `orca automations edit <id> --disabled` to stop it, or `orca automations remove <id>` to delete it with its run history. Codex: change it in the Codex app. Claude Code: turn off the routine with `/schedule`. Antigravity: update or cancel via `/schedule`, Scheduled Tasks, or `manage_task` (`kill`). Then set `providers.schedule = "manual"`.

Say that `study-session` and `study-review` still work, and that Read Frog keeps scheduling every card under FSRS (no sleep, no deletion).
