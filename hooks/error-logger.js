'use strict';

module.exports = {
  name: 'error-logger',
  description: 'Logs tool failures with context to .claude/error-log.txt',
  category: 'logging',
  event: 'PostToolUse',
  matcher: '*',
  blocking: false,
  script: [
    '#!/bin/bash',
    '# error-logger: logs tool failures with exit code context',
    'EXIT_CODE="${CLAUDE_TOOL_EXIT_CODE:-0}"',
    'if [ "$EXIT_CODE" = "0" ]; then',
    '  exit 0',
    'fi',
    'LOG_DIR=".claude"',
    'LOG_FILE="$LOG_DIR/error-log.txt"',
    'mkdir -p "$LOG_DIR"',
    'TIMESTAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")',
    'TOOL="${CLAUDE_TOOL_NAME:-unknown}"',
    'INPUT_PREVIEW=$(echo "${CLAUDE_TOOL_INPUT}" | head -c 300 | tr \'\\n\' \' \')',
    'OUTPUT_PREVIEW=$(echo "${CLAUDE_TOOL_OUTPUT}" | head -c 300 | tr \'\\n\' \' \')',
    'echo "[$TIMESTAMP] ERROR tool=$TOOL exit=$EXIT_CODE" >> "$LOG_FILE"',
    'echo "  input:  $INPUT_PREVIEW" >> "$LOG_FILE"',
    'echo "  output: $OUTPUT_PREVIEW" >> "$LOG_FILE"',
    'echo "" >> "$LOG_FILE"',
    'exit 0',
  ].join('\n'),
  testCommand: 'CLAUDE_TOOL_NAME="Bash" CLAUDE_TOOL_EXIT_CODE="1" CLAUDE_TOOL_INPUT="bad command" bash .claude/hooks/error-logger.sh && tail -5 .claude/error-log.txt',
  settingsSnippet: {
    hooks: {
      PostToolUse: [
        {
          matcher: '*',
          hooks: [{ type: 'command', command: 'bash .claude/hooks/error-logger.sh' }],
        },
      ],
    },
  },
};
