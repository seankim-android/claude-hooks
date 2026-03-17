'use strict';

module.exports = {
  name: 'task-complete-notify',
  description: 'Sends a macOS desktop notification when Claude finishes a task, falls back to echo',
  category: 'notifications',
  event: 'Stop',
  matcher: null,
  blocking: false,
  script: [
    '#!/bin/bash',
    '# task-complete-notify: desktop notification on task completion',
    'MESSAGE="Claude Code task complete"',
    'TITLE="Claude Code"',
    'if command -v osascript &>/dev/null; then',
    '  osascript -e "display notification \\"$MESSAGE\\" with title \\"$TITLE\\"" 2>/dev/null && exit 0',
    'fi',
    'if command -v notify-send &>/dev/null; then',
    '  notify-send "$TITLE" "$MESSAGE" 2>/dev/null && exit 0',
    'fi',
    'echo "[Claude Code] Task complete"',
    'exit 0',
  ].join('\n'),
  testCommand: 'bash .claude/hooks/task-complete-notify.sh',
  settingsSnippet: {
    hooks: {
      Stop: [
        {
          hooks: [{ type: 'command', command: 'bash .claude/hooks/task-complete-notify.sh' }],
        },
      ],
    },
  },
};
