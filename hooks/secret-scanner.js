'use strict';

module.exports = {
  name: 'secret-scanner',
  description: 'Blocks Write if file content matches common credential patterns (api_key=, password=, token= with values)',
  category: 'safety',
  event: 'PreToolUse',
  matcher: 'Write',
  blocking: true,
  script: [
    '#!/bin/bash',
    '# secret-scanner: blocks writes containing credential patterns',
    'PATTERN="(api_key|apikey|api_secret|password|passwd|secret_key|access_token|auth_token|private_key)[[:space:]]*[=:][[:space:]]*[A-Za-z0-9+/]{8,}"',
    'if echo "$CLAUDE_TOOL_INPUT" | grep -qiE "$PATTERN"; then',
    '  echo "ERROR: Blocked write -- content appears to contain credentials or secrets" >&2',
    '  echo "Review the content and use environment variables instead" >&2',
    '  exit 1',
    'fi',
    'exit 0',
  ].join('\n'),
  testCommand: "CLAUDE_TOOL_INPUT='api_key=abc123secretvalue' bash .claude/hooks/secret-scanner.sh; [ $? -eq 1 ] && echo PASS || echo FAIL",
  settingsSnippet: {
    hooks: {
      PreToolUse: [
        {
          matcher: 'Write',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/secret-scanner.sh' }],
        },
      ],
    },
  },
};
