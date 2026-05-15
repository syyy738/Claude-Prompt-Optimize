#!/usr/bin/env node
import { unlinkSync, existsSync, readFileSync, writeFileSync, readdirSync, rmdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const CLAUDE_DIR = join(homedir(), '.claude');
const REMOVE = [
  join(CLAUDE_DIR, 'scripts', 'cpo.js'),
  join(CLAUDE_DIR, 'scripts', 'optimize.js'),
  join(CLAUDE_DIR, 'commands', 'cpo.md'),
  join(CLAUDE_DIR, 'cpo.config.json'),
];

let removed = 0;
for (const file of REMOVE) {
  if (existsSync(file)) {
    unlinkSync(file);
    removed++;
  }
}

// Clean up permission from settings.json
const settingsPath = join(CLAUDE_DIR, 'settings.json');
if (existsSync(settingsPath)) {
  try {
    const raw = readFileSync(settingsPath, 'utf-8');
    const settings = JSON.parse(raw);
    const perms = settings.permissions?.allow;
    if (perms) {
      const filtered = perms.filter((p) => !p.includes('scripts/cpo.js'));
      if (filtered.length !== perms.length) {
        settings.permissions.allow = filtered;
        writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
        removed++;
      }
    }
  } catch {}
}

// Remove scripts dir if empty
const scriptsDir = join(CLAUDE_DIR, 'scripts');
if (existsSync(scriptsDir)) {
  try {
    const remaining = readdirSync(scriptsDir);
    if (remaining.length === 0) rmdirSync(scriptsDir);
  } catch {} // ignore if can't remove
}

if (removed > 0) {
  console.log(`✅ Uninstall complete. Removed ${removed} files.`);
  console.log('Restart Claude Code CLI for changes to take effect.');
} else {
  console.log('ℹ️  Nothing to uninstall. Claude Prompt Optimize was not found.');
}
