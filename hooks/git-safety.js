'use strict';

module.exports = {
  name: 'git-safety',
  description: 'Blocks git add -A and git add . to prevent accidentally staging sensitive files',
  category: 'safety',
  event: 'PreToolUse',
  matcher: 'Bash',
  blocking: true,
  script: [
    '#!/bin/bash',
    '# git-safety: blocks git add -A and git add . to prevent staging sensitive files',
    'if echo "$CLAUDE_TOOL_INPUT" | grep -qE \'git add (-A|\\.)(\\s|$)\'; then',
    '  echo "ERROR: Blocked git add -A or git add . -- use specific file paths instead" >&2',
    '  exit 1',
    'fi',
    'exit 0',
  ].join('\n'),
  testCommand: 'CLAUDE_TOOL_INPUT="git add -A" bash .claude/hooks/git-safety.sh; [ $? -eq 1 ] && echo PASS || echo FAIL',
  settingsSnippet: {
    hooks: {
      PreToolUse: [
        {
          matcher: 'Bash',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/git-safety.sh' }],
        },
      ],
    },
  },
};
