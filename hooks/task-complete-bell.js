'use strict';

module.exports = {
  name: 'task-complete-bell',
  description: 'Plays a terminal bell when Claude finishes a task (Stop event)',
  category: 'notifications',
  event: 'Stop',
  matcher: null,
  blocking: false,
  script: [
    '#!/bin/bash',
    '# task-complete-bell: plays terminal bell on task completion',
    "printf '\\a'",
    'exit 0',
  ].join('\n'),
  testCommand: 'bash .claude/hooks/task-complete-bell.sh && echo "Bell sent"',
  settingsSnippet: {
    hooks: {
      Stop: [
        {
          hooks: [{ type: 'command', command: 'bash .claude/hooks/task-complete-bell.sh' }],
        },
      ],
    },
  },
};
