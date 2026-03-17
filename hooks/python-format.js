'use strict';

module.exports = {
  name: 'python-format',
  description: 'Runs black formatter on .py files after Write tool use',
  category: 'code-quality',
  event: 'PostToolUse',
  matcher: 'Write',
  blocking: false,
  script: [
    '#!/bin/bash',
    '# python-format: auto-format Python files with black after writes',
    'FILE_PATH=$(echo "$CLAUDE_TOOL_INPUT" | grep -oP \'"file_path":\\s*"\\K[^"]+\' | head -1)',
    'if [ -z "$FILE_PATH" ]; then exit 0; fi',
    'if ! echo "$FILE_PATH" | grep -qE \'\\.py$\'; then exit 0; fi',
    'if command -v black &>/dev/null; then',
    '  black "$FILE_PATH" 2>/dev/null',
    'elif python3 -m black --version &>/dev/null 2>&1; then',
    '  python3 -m black "$FILE_PATH" 2>/dev/null',
    'elif python -m black --version &>/dev/null 2>&1; then',
    '  python -m black "$FILE_PATH" 2>/dev/null',
    'fi',
    'exit 0',
  ].join('\n'),
  testCommand: 'echo "def foo( x,y ): return x+y" > /tmp/test-black.py && CLAUDE_TOOL_INPUT=\'{"file_path":"/tmp/test-black.py"}\' bash .claude/hooks/python-format.sh && echo done',
  settingsSnippet: {
    hooks: {
      PostToolUse: [
        {
          matcher: 'Write',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/python-format.sh' }],
        },
      ],
    },
  },
};
