'use strict';

const fs = require('fs');
const path = require('path');
const { readSettings, writeSettings, mergeHook } = require('./settings');

function getHooksDir() {
  return path.join(process.cwd(), '.claude', 'hooks');
}

function installHook(hook) {
  const hooksDir = getHooksDir();
  if (!fs.existsSync(hooksDir)) {
    fs.mkdirSync(hooksDir, { recursive: true });
  }

  // Write the shell script
  const scriptPath = path.join(hooksDir, `${hook.name}.sh`);
  fs.writeFileSync(scriptPath, hook.script, { mode: 0o755 });

  // Merge settings
  const settings = readSettings();
  const updated = mergeHook(settings, hook.settingsSnippet.hooks);
  writeSettings(updated);

  return scriptPath;
}

module.exports = { installHook };
