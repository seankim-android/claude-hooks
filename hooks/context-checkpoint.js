'use strict';

module.exports = {
  name: 'context-checkpoint',
  description: 'On Stop, prints a reminder to update tasks/current-task.md to maintain task state across sessions',
  category: 'notifications',
  event: 'Stop',
  matcher: null,
  blocking: false,
  script: [
    '#!/bin/bash',
    '# context-checkpoint: reminder to update task state file on session end',
    'TASK_FILE="tasks/current-task.md"',
    'if [ -f "$TASK_FILE" ]; then',
    '  echo ""',
    '  echo "[claude-hooks] Task state file found at $TASK_FILE"',
    '  echo "[claude-hooks] Remember to update last_checkpoint before ending your session"',
    '  echo ""',
    'else',
    '  echo ""',
    '  echo "[claude-hooks] No $TASK_FILE found -- consider creating one for long tasks"',
    '  echo ""',
    'fi',
    'exit 0',
  ].join('\n'),
  testCommand: 'bash .claude/hooks/context-checkpoint.sh',
  settingsSnippet: {
    hooks: {
      Stop: [
        {
          hooks: [{ type: 'command', command: 'bash .claude/hooks/context-checkpoint.sh' }],
        },
      ],
    },
  },
};
