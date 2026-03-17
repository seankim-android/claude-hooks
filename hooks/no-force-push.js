'use strict';

module.exports = {
  name: 'no-force-push',
  description: 'Blocks git push --force to main or master branches',
  category: 'safety',
  event: 'PreToolUse',
  matcher: 'Bash',
  blocking: true,
  script: [
    '#!/bin/bash',
    '# no-force-push: blocks force push to main/master',
    'if echo "$CLAUDE_TOOL_INPUT" | grep -qE \'git push.*(--force|-f)\' && echo "$CLAUDE_TOOL_INPUT" | grep -qE \'(main|master)\'; then',
    '  echo "ERROR: Blocked force push to main/master -- this is a protected branch" >&2',
    '  exit 1',
    'fi',
    'if echo "$CLAUDE_TOOL_INPUT" | grep -qE \'git push origin (--force|-f)\\s*$\'; then',
    '  echo "ERROR: Blocked force push -- specify a non-protected branch explicitly" >&2',
    '  exit 1',
    'fi',
    'exit 0',
  ].join('\n'),
  testCommand: 'CLAUDE_TOOL_INPUT="git push origin --force main" bash .claude/hooks/no-force-push.sh; [ $? -eq 1 ] && echo PASS || echo FAIL',
  settingsSnippet: {
    hooks: {
      PreToolUse: [
        {
          matcher: 'Bash',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/no-force-push.sh' }],
        },
      ],
    },
  },
};
