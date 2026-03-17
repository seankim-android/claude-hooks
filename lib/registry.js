'use strict';

const path = require('path');
const fs = require('fs');

const HOOK_NAMES = [
  'git-safety',
  'secret-scanner',
  'no-force-push',
  'read-before-edit',
  'tool-logger',
  'error-logger',
  'task-complete-bell',
  'task-complete-notify',
  'prettier-on-write',
  'eslint-check',
  'python-format',
  'context-checkpoint',
];

function loadAll() {
  const hooksDir = path.join(__dirname, '..', 'hooks');
  return HOOK_NAMES.map((name) => {
    const hookPath = path.join(hooksDir, `${name}.js`);
    return require(hookPath);
  });
}

function findByName(name) {
  const all = loadAll();
  return all.find((h) => h.name === name) || null;
}

function filterByCategory(category) {
  return loadAll().filter((h) => h.category === category);
}

function getCategories() {
  const all = loadAll();
  return [...new Set(all.map((h) => h.category))];
}

module.exports = { loadAll, findByName, filterByCategory, getCategories };
