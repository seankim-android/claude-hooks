'use strict';

const fs = require('fs');
const path = require('path');

const SETTINGS_PATH = path.join(process.cwd(), '.claude', 'settings.json');

function readSettings() {
  if (!fs.existsSync(SETTINGS_PATH)) {
    return {};
  }
  try {
    const raw = fs.readFileSync(SETTINGS_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    throw new Error(`Failed to parse .claude/settings.json: ${e.message}`);
  }
}

function writeSettings(data) {
  const dir = path.dirname(SETTINGS_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

/**
 * Merge hook entry into settings without duplicating.
 * settingsSnippet.hooks looks like:
 *   { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: '...' }] }] }
 * or for Stop:
 *   { Stop: [{ hooks: [{ type: 'command', command: '...' }] }] }
 */
function mergeHook(settings, snippetHooks) {
  if (!settings.hooks) {
    settings.hooks = {};
  }

  for (const [event, entries] of Object.entries(snippetHooks)) {
    if (!settings.hooks[event]) {
      settings.hooks[event] = [];
    }

    for (const entry of entries) {
      const command = entry.hooks && entry.hooks[0] && entry.hooks[0].command;
      if (!command) continue;

      // Check for existing entry with same command to avoid duplicates
      const existingIndex = settings.hooks[event].findIndex((existing) => {
        if (entry.matcher && existing.matcher !== entry.matcher) return false;
        return (
          existing.hooks &&
          existing.hooks.some((h) => h.command === command)
        );
      });

      if (existingIndex === -1) {
        settings.hooks[event].push(entry);
      }
    }
  }

  return settings;
}

/**
 * Remove hook entries matching a command pattern from settings.
 */
function removeHook(settings, hookName) {
  if (!settings.hooks) return settings;

  const scriptName = `${hookName}.sh`;

  for (const [event, entries] of Object.entries(settings.hooks)) {
    settings.hooks[event] = entries.filter((entry) => {
      if (!entry.hooks) return true;
      return !entry.hooks.some(
        (h) => h.command && h.command.includes(scriptName)
      );
    });

    if (settings.hooks[event].length === 0) {
      delete settings.hooks[event];
    }
  }

  if (Object.keys(settings.hooks).length === 0) {
    delete settings.hooks;
  }

  return settings;
}

module.exports = { readSettings, writeSettings, mergeHook, removeHook, SETTINGS_PATH };
