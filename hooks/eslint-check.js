'use strict';

module.exports = {
  name: 'eslint-check',
  description: 'Runs eslint on modified JS/TS files after Write (advisory, non-blocking)',
  category: 'code-quality',
  event: 'PostToolUse',
  matcher: 'Write',
  blocking: false,
  script: [
    '#!/bin/bash',
    '# eslint-check: advisory lint check after writes',
    'FILE_PATH=$(echo "$CLAUDE_TOOL_INPUT" | grep -oP \'"file_path":\\s*"\\K[^"]+\' | head -1)',
    'if [ -z "$FILE_PATH" ]; then exit 0; fi',
    'if ! echo "$FILE_PATH" | grep -qE \'\\.(js|jsx|ts|tsx|mjs|cjs)$\'; then exit 0; fi',
    'ESLINT_CMD=""',
    'if command -v eslint &>/dev/null; then',
    '  ESLINT_CMD="eslint"',
    'elif [ -f "node_modules/.bin/eslint" ]; then',
    '  ESLINT_CMD="node_modules/.bin/eslint"',
    'else',
    '  exit 0',
    'fi',
    'OUTPUT=$($ESLINT_CMD "$FILE_PATH" 2>&1)',
    'EXIT_CODE=$?',
    'if [ $EXIT_CODE -ne 0 ]; then',
    '  echo "ESLint advisory for $FILE_PATH:" >&2',
    '  echo "$OUTPUT" >&2',
    'fi',
    'exit 0',
  ].join('\n'),
  testCommand: 'CLAUDE_TOOL_INPUT=\'{"file_path":"/tmp/nonexistent.js"}\' bash .claude/hooks/eslint-check.sh; echo "Exit: $?"',
  settingsSnippet: {
    hooks: {
      PostToolUse: [
        {
          matcher: 'Write',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/eslint-check.sh' }],
        },
      ],
    },
  },
};
