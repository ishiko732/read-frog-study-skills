# Reminders & the No-Skip Rule

## 1. No-Skip Rule

A scheduled run never advances `current_lesson`. It reads `course.toml` and:

- `in_progress` → resume at `checkpoint`.
- `pending` → start the lesson.
- `done` or `skipped` (pointer not yet moved) → move to the next `pending` or `in_progress` lesson in file order; if none is left, run §4.

Three ignored reminders all point at the same lesson.

Prompt for every scheduler (adapt the path and language):

```text
Open <course-dir>/course.toml, load profile.md (in a hub, then <course-dir>/profile.md on top) and the active entries in mistakes/. If current_lesson is "in_progress", greet me with the checkpoint and resume it; if "pending", start it interactively. Never move past current_lesson unless it is already "done" or "skipped". If no lesson is left, run study-review on the last 2–3 lessons and the active mistakes instead.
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

**Orca Bot** (`∀a ∈ BotReminders: IsAbsolute(courseDir(a))`, where `BotReminders` = reminders created with `--bot`, and `courseDir(a)` = `<course-dir>` in `a`'s `--prompt` and `--precheck`): replace `--provider` and `--reuse-session` with `--bot <bot-name>`. A bot runs in `~/.orca/bots/<bot-name>`, not the course workspace, so `<course-dir>` must be absolute; a relative one makes `grep` exit 2 and every run skips as `skipped_precheck`.

### Codex (`providers.schedule = "codex"`)

Create a recurring automation in the Codex app pointed at the course folder, using the §1 prompt. If that is not possible from the shell, print the title, schedule, folder, and prompt for the user to paste.

### Claude Code (`providers.schedule = "claude"`)

`/schedule` creates a cloud routine that runs against the remote Git repository, not this machine. It only sees progress that has been pushed, so use it only if the user agrees to push course progress. Otherwise offer `manual` with a calendar reminder.

### Manual (`providers.schedule = "manual"`)

No scheduler. On request, write a `.ics` reminder whose description holds the §1 prompt.

## 4. Course End (two stages)

Find the Orca automation ID under `Study: <Course Title>` in `orca automations list --json`.

1. **Consolidate**: when no lesson is `pending` or `in_progress`, set `phase = "consolidating"` and keep the reminder. Offer a lower cadence (every other day or weekly; Orca: `orca automations edit <id> --trigger "<cron>"`). The §1 prompt already switches runs to `study-review`.
2. **Complete**: when the last 2–3 lessons have no `active` mistakes, or the user ends the course (remaining lessons → `skipped`), set `phase = "completed"` and ask whether to stop the reminder. Orca: `orca automations edit <id> --disabled` to stop it, or `orca automations remove <id>` to delete it with its run history. Codex: change it in the Codex app. Claude Code: turn off the routine with `/schedule`. Then set `providers.schedule = "manual"`.

Say that `study-session` and `study-review` still work, and that Read Frog keeps scheduling every card under FSRS (no sleep, no deletion).
