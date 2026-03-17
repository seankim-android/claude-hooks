# claude-hooks

A curated library of production Claude Code hooks with a one-command installer.

Stop rebuilding the same 5 safety hooks in every project. Install the ones you want in one line.

## Quick start

```bash
# See what's available
npx claude-hooks list

# Install a hook
npx claude-hooks add git-safety

# Install multiple at once
npx claude-hooks add git-safety no-force-push secret-scanner

# Verify your setup
npx claude-hooks check
```

## What it does

`claude-hooks add` does three things:

1. Writes the hook script to `.claude/hooks/<name>.sh`
2. Merges the hook entry into `.claude/settings.json`
3. Confirms what was installed

It never overwrites existing entries. Running `add` twice is safe.

## Commands

```
npx claude-hooks list                    List all available hooks
npx claude-hooks list --category safety  Filter by category
npx claude-hooks add git-safety          Install a hook
npx claude-hooks add git-safety rate-limit-guard   Install multiple
npx claude-hooks remove git-safety       Remove a hook
npx claude-hooks check                   Verify installed hooks are valid
npx claude-hooks show git-safety         Show hook details and script
```

## The hooks

### Safety

**git-safety**
Blocks `git add -A` and `git add .` to prevent accidentally staging `.env` files, build artifacts, or credentials. Forces explicit file paths.

```bash
npx claude-hooks add git-safety
```

---

**secret-scanner**
Blocks Write operations if the content matches common credential patterns: `api_key=`, `password=`, `token=` with values. Catches hardcoded secrets before they land in files.

```bash
npx claude-hooks add secret-scanner
```

---

**no-force-push**
Blocks `git push --force` to `main` or `master`. If you need to force push a feature branch, do it explicitly — this only protects the protected branches.

```bash
npx claude-hooks add no-force-push
```

---

**read-before-edit**
Advisory warning when Claude edits a file it hasn't read in the current session. Non-blocking — just prints a warning. Helps catch edits that might overwrite unseen changes.

```bash
npx claude-hooks add read-before-edit
```

---

### Logging

**tool-logger**
Logs every tool call with a timestamp to `.claude/hooks-log.txt`. Useful for auditing what Claude did during a session.

```bash
npx claude-hooks add tool-logger
```

Log format:
```
[2026-03-17T10:30:00Z] TOOL=Bash input=git status
[2026-03-17T10:30:01Z] TOOL=Write input={"file_path":"src/index.ts"...
```

---

**error-logger**
Logs tool failures to `.claude/error-log.txt`. Only writes on non-zero exit codes, so the log stays clean. Includes the tool name, input, and output for each failure.

```bash
npx claude-hooks add error-logger
```

---

### Notifications

**task-complete-bell**
Plays a terminal bell (`\a`) when Claude finishes a task. Works in any terminal that supports the bell character.

```bash
npx claude-hooks add task-complete-bell
```

---

**task-complete-notify**
Sends a desktop notification when Claude finishes. Uses `osascript` on macOS, `notify-send` on Linux, falls back to a terminal echo if neither is available.

```bash
npx claude-hooks add task-complete-notify
```

---

### Code quality

**prettier-on-write**
Runs `prettier --write` on JS/TS files after Claude writes them. Uses `npx prettier` if the global binary isn't installed. Silently skips if prettier isn't available.

```bash
npx claude-hooks add prettier-on-write
```

---

**eslint-check**
Runs eslint on modified JS/TS files after Write. Advisory only — prints warnings but doesn't block. Looks for `eslint` in PATH or `node_modules/.bin/eslint`.

```bash
npx claude-hooks add eslint-check
```

---

**python-format**
Runs `black` on `.py` files after Write. Tries `black`, then `python3 -m black`, then `python -m black`. Silently skips if black isn't installed.

```bash
npx claude-hooks add python-format
```

---

**context-checkpoint**
On Stop, prints a reminder to update `tasks/current-task.md`. Helps maintain task state across Claude sessions and context resets. Non-blocking, just informational.

```bash
npx claude-hooks add context-checkpoint
```

---

## How settings.json works

`claude-hooks add` merges into `.claude/settings.json` without destroying existing config:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": "bash .claude/hooks/git-safety.sh" }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "bash .claude/hooks/task-complete-bell.sh" }
        ]
      }
    ]
  }
}
```

Existing keys are preserved. Duplicate entries are detected by command string — running `add` twice won't create duplicates.

## Requirements

- Node.js 14+
- Zero npm dependencies

## License

MIT
