'use strict';

module.exports = {
  name: 'read-before-edit',
  description: 'Advisory warning before Edit without a recent Read of the same file (non-blocking)',
  category: 'safety',
  event: 'PreToolUse',
  matcher: 'Edit',
  blocking: false,
  script: [
    '#!/bin/bash',
    '# read-before-edit: advisory warning when editing without reading first',
    'LOG_FILE="${TMPDIR:-/tmp}/.claude-read-log-$$"',
    'FILE_PATH=$(echo "$CLAUDE_TOOL_INPUT" | grep -oP \'"file_path":\\s*"\\K[^"]+\' | head -1)',
    'if [ -z "$FILE_PATH" ]; then',
    '  exit 0',
    'fi',
    'if [ -f "$LOG_FILE" ] && grep -qF "$FILE_PATH" "$LOG_FILE"; then',
    '  exit 0',
    'fi',
    'echo "WARNING: Editing $FILE_PATH without a recent Read -- consider reading it first to avoid overwriting unseen changes" >&2',
    'exit 0',
  ].join('\n'),
  testCommand: 'CLAUDE_TOOL_INPUT=\'{"file_path":"/tmp/test.js"}\' bash .claude/hooks/read-before-edit.sh; echo "Exit: $?"',
  settingsSnippet: {
    hooks: {
      PreToolUse: [
        {
          matcher: 'Edit',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/read-before-edit.sh' }],
        },
      ],
    },
  },
};
