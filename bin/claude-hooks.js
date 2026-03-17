#!/usr/bin/env node
'use strict';

const path = require('path');
const fs = require('fs');
const { loadAll, findByName, filterByCategory, getCategories } = require('../lib/registry');
const { installHook } = require('../lib/installer');
const { readSettings, writeSettings, removeHook, SETTINGS_PATH } = require('../lib/settings');

const args = process.argv.slice(2);
const command = args[0];

function pad(str, len) {
  return str + ' '.repeat(Math.max(0, len - str.length));
}

function printHookRow(hook) {
  const blocking = hook.blocking ? ' [blocking]' : '';
  const matcher = hook.matcher ? `${hook.event}:${hook.matcher}` : hook.event;
  console.log(`  ${pad(hook.name, 24)} ${pad(hook.category, 16)} ${pad(matcher, 22)} ${hook.description.slice(0, 60)}${blocking}`);
}

// ── list ──────────────────────────────────────────────────────────────────────
if (command === 'list') {
  const categoryFlag = args.indexOf('--category');
  const category = categoryFlag !== -1 ? args[categoryFlag + 1] : null;

  let hooks = loadAll();
  if (category) {
    hooks = hooks.filter((h) => h.category === category);
    if (hooks.length === 0) {
      console.log(`No hooks found in category: ${category}`);
      console.log(`Available categories: ${getCategories().join(', ')}`);
      process.exit(1);
    }
  }

  console.log('');
  console.log(`  ${pad('NAME', 24)} ${pad('CATEGORY', 16)} ${pad('EVENT:MATCHER', 22)} DESCRIPTION`);
  console.log('  ' + '-'.repeat(100));
  hooks.forEach(printHookRow);
  console.log('');
  console.log(`  ${hooks.length} hook(s) available`);
  if (!category) {
    console.log(`  Categories: ${getCategories().join(', ')}`);
  }
  console.log('');
  console.log('  Add a hook: npx claude-hooks add <name>');
  console.log('');

// ── add ───────────────────────────────────────────────────────────────────────
} else if (command === 'add') {
  const names = args.slice(1).filter((a) => !a.startsWith('--'));
  if (names.length === 0) {
    console.error('Usage: claude-hooks add <hook-name> [hook-name ...]');
    console.error('Run "claude-hooks list" to see available hooks');
    process.exit(1);
  }

  let anyFailed = false;
  for (const name of names) {
    const hook = findByName(name);
    if (!hook) {
      console.error(`Hook not found: ${name}`);
      console.error(`Run "claude-hooks list" to see available hooks`);
      anyFailed = true;
      continue;
    }

    try {
      const scriptPath = installHook(hook);
      const matcher = hook.matcher ? `${hook.event} ${hook.matcher}` : hook.event;
      console.log(`Added ${hook.name} to ${matcher} hooks`);
      console.log(`  Script: ${scriptPath}`);
      console.log(`  Settings: ${SETTINGS_PATH}`);
    } catch (e) {
      console.error(`Failed to add ${name}: ${e.message}`);
      anyFailed = true;
    }
  }

  if (anyFailed) process.exit(1);

// ── remove ────────────────────────────────────────────────────────────────────
} else if (command === 'remove') {
  const name = args[1];
  if (!name) {
    console.error('Usage: claude-hooks remove <hook-name>');
    process.exit(1);
  }

  const hook = findByName(name);
  if (!hook) {
    console.error(`Hook not found: ${name}`);
    process.exit(1);
  }

  // Remove script file
  const scriptPath = path.join(process.cwd(), '.claude', 'hooks', `${name}.sh`);
  let scriptRemoved = false;
  if (fs.existsSync(scriptPath)) {
    fs.unlinkSync(scriptPath);
    scriptRemoved = true;
  }

  // Remove from settings
  let settingsUpdated = false;
  try {
    const settings = readSettings();
    const updated = removeHook(settings, name);
    writeSettings(updated);
    settingsUpdated = true;
  } catch (e) {
    console.error(`Warning: could not update settings.json: ${e.message}`);
  }

  if (scriptRemoved || settingsUpdated) {
    console.log(`Removed ${name}`);
    if (scriptRemoved) console.log(`  Deleted: ${scriptPath}`);
    if (settingsUpdated) console.log(`  Updated: ${SETTINGS_PATH}`);
  } else {
    console.log(`${name} was not installed`);
  }

// ── check ─────────────────────────────────────────────────────────────────────
} else if (command === 'check') {
  let passed = 0;
  let failed = 0;

  // Check settings.json is valid JSON
  if (fs.existsSync(SETTINGS_PATH)) {
    try {
      const raw = fs.readFileSync(SETTINGS_PATH, 'utf8');
      JSON.parse(raw);
      console.log(`OK  .claude/settings.json — valid JSON`);
      passed++;
    } catch (e) {
      console.error(`FAIL .claude/settings.json — invalid JSON: ${e.message}`);
      failed++;
    }
  } else {
    console.log(`INFO .claude/settings.json — not found (no hooks installed)`);
  }

  // Check each installed hook script exists and is non-empty
  const hooksDir = path.join(process.cwd(), '.claude', 'hooks');
  if (fs.existsSync(hooksDir)) {
    const scripts = fs.readdirSync(hooksDir).filter((f) => f.endsWith('.sh'));
    if (scripts.length === 0) {
      console.log(`INFO .claude/hooks/ — no hook scripts found`);
    }
    for (const script of scripts) {
      const scriptPath = path.join(hooksDir, script);
      try {
        const stat = fs.statSync(scriptPath);
        if (stat.size === 0) {
          console.error(`FAIL ${script} — empty file`);
          failed++;
        } else {
          console.log(`OK  ${script} — ${stat.size} bytes`);
          passed++;
        }
      } catch (e) {
        console.error(`FAIL ${script} — ${e.message}`);
        failed++;
      }
    }
  }

  console.log('');
  console.log(`${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);

// ── show ──────────────────────────────────────────────────────────────────────
} else if (command === 'show') {
  const name = args[1];
  if (!name) {
    console.error('Usage: claude-hooks show <hook-name>');
    process.exit(1);
  }

  const hook = findByName(name);
  if (!hook) {
    console.error(`Hook not found: ${name}`);
    console.error(`Run "claude-hooks list" to see available hooks`);
    process.exit(1);
  }

  const matcher = hook.matcher ? `${hook.event}:${hook.matcher}` : hook.event;
  const blocking = hook.blocking ? 'yes (exits 1 to block)' : 'no (advisory only)';

  console.log('');
  console.log(`Name:        ${hook.name}`);
  console.log(`Description: ${hook.description}`);
  console.log(`Category:    ${hook.category}`);
  console.log(`Event:       ${matcher}`);
  console.log(`Blocking:    ${blocking}`);
  console.log('');
  console.log('Script:');
  console.log('─'.repeat(60));
  console.log(hook.script);
  console.log('─'.repeat(60));
  console.log('');
  if (hook.testCommand) {
    console.log('Test command:');
    console.log(`  ${hook.testCommand}`);
    console.log('');
  }
  console.log(`Install: npx claude-hooks add ${hook.name}`);
  console.log('');

// ── help / default ────────────────────────────────────────────────────────────
} else {
  const isHelp = command === 'help' || command === '--help' || command === '-h';
  if (command && !isHelp) {
    console.error(`Unknown command: ${command}`);
    console.error('');
  }

  console.log('');
  console.log('claude-hooks — curated Claude Code hook library');
  console.log('');
  console.log('Usage:');
  console.log('  npx claude-hooks list                     List all available hooks');
  console.log('  npx claude-hooks list --category safety   Filter by category');
  console.log('  npx claude-hooks add <name> [name...]     Install one or more hooks');
  console.log('  npx claude-hooks remove <name>            Remove a hook');
  console.log('  npx claude-hooks check                    Verify installed hooks');
  console.log('  npx claude-hooks show <name>              Show hook details and script');
  console.log('');
  console.log(`Categories: ${getCategories().join(', ')}`);
  console.log('');

  if (command && !isHelp) process.exit(1);
}
