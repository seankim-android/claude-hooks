'use strict';

module.exports = {
  name: 'tool-logger',
  description: 'Logs every tool call with timestamp to .claude/hooks-log.txt',
  category: 'logging',
  event: 'PostToolUse',
  matcher: '*',
  blocking: false,
  script: [
    '#!/bin/bash',
    '# tool-logger: logs all tool calls with timestamps',
    'LOG_DIR=".claude"',
    'LOG_FILE="$LOG_DIR/hooks-log.txt"',
    'mkdir -p "$LOG_DIR"',
    'TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")',
    'TOOL="${CLAUDE_TOOL_NAME:-unknown}"',
    'INPUT_PREVIEW=$(echo "${CLAUDE_TOOL_INPUT}" | head -c 200 | tr \'\\n\' \' \')',
    'echo "[$TIMESTAMP] TOOL=$TOOL input=$INPUT_PREVIEW" >> "$LOG_FILE"',
    'exit 0',
  ].join('\n'),
  testCommand: 'CLAUDE_TOOL_NAME="Bash" CLAUDE_TOOL_INPUT="echo hello" bash .claude/hooks/tool-logger.sh && tail -1 .claude/hooks-log.txt',
  settingsSnippet: {
    hooks: {
      PostToolUse: [
        {
          matcher: '*',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/tool-logger.sh' }],
        },
      ],
    },
  },
};
