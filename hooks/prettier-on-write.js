'use strict';

module.exports = {
  name: 'prettier-on-write',
  description: 'Runs prettier --write on JS/TS files after Write tool use',
  category: 'code-quality',
  event: 'PostToolUse',
  matcher: 'Write',
  blocking: false,
  script: [
    '#!/bin/bash',
    '# prettier-on-write: auto-format JS/TS files after writes',
    'FILE_PATH=$(echo "$CLAUDE_TOOL_INPUT" | grep -oP \'"file_path":\\s*"\\K[^"]+\' | head -1)',
    'if [ -z "$FILE_PATH" ]; then exit 0; fi',
    'if ! echo "$FILE_PATH" | grep -qE \'\\.(js|jsx|ts|tsx|mjs|cjs)$\'; then exit 0; fi',
    'if command -v prettier &>/dev/null; then',
    '  prettier --write "$FILE_PATH" 2>/dev/null',
    'elif [ -f "node_modules/.bin/prettier" ]; then',
    '  node_modules/.bin/prettier --write "$FILE_PATH" 2>/dev/null',
    'fi',
    'exit 0',
  ].join('\n'),
  testCommand: 'echo "const x={a:1}" > /tmp/test-prettier.js && CLAUDE_TOOL_INPUT=\'{"file_path":"/tmp/test-prettier.js"}\' bash .claude/hooks/prettier-on-write.sh && echo done',
  settingsSnippet: {
    hooks: {
      PostToolUse: [
        {
          matcher: 'Write',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/prettier-on-write.sh' }],
        },
      ],
    },
  },
};
