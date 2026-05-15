#!/usr/bin/env node
import { mkdirSync, copyFileSync, writeFileSync, existsSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { homedir } from 'os';
import { fileURLToPath } from 'url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const CLAUDE_DIR = join(homedir(), '.claude');
const SCRIPTS_DIR = join(CLAUDE_DIR, 'scripts');
const COMMANDS_DIR = join(CLAUDE_DIR, 'commands');

console.log('Installing Claude Prompt Optimize to ~/.claude/ ...');

// 1. Create directories
mkdirSync(SCRIPTS_DIR, { recursive: true });
mkdirSync(COMMANDS_DIR, { recursive: true });

// 2. Copy scripts
copyFileSync(join(ROOT, 'cpo.js'), join(SCRIPTS_DIR, 'cpo.js'));
copyFileSync(join(ROOT, 'optimize.js'), join(SCRIPTS_DIR, 'optimize.js'));
console.log('  ✓ Scripts copied to ~/.claude/scripts/');

// 3. Create command file
writeFileSync(join(COMMANDS_DIR, 'cpo.md'), `---
description: 优化提示词 - 调用模型提升精准度和机器可读性
argument-hint: <原始提示词>
---

Execute this Bash command immediately with NO modifications to the arguments:

\`\`\`bash
node ${join(SCRIPTS_DIR, 'cpo.js')} $ARGUMENTS
\`\`\`

After the command finishes, show its output to the user exactly as returned. Do NOT summarize, modify, or add commentary to the output. Do NOT offer to create, edit, or write any code based on the output. Just display the raw command output. This is critical.
`);
console.log('  ✓ Command registered at ~/.claude/commands/cpo.md');

// 4. Create config file from template
const configDest = join(CLAUDE_DIR, 'cpo.config.json');
if (!existsSync(configDest)) {
  const examplePath = join(ROOT, '..', 'cpo.config.example.json');
  if (existsSync(examplePath)) {
    copyFileSync(examplePath, configDest);
  } else {
    writeFileSync(configDest, JSON.stringify({
      mode: 'auto',
      custom: { provider: 'deepseek', apiKey: '', baseURL: '', model: '' },
    }, null, 2));
  }
  console.log('  ✓ Config created at ~/.claude/cpo.config.json');
} else {
  console.log('  - Config already exists, skipped');
}

// 5. Add permission to global settings
const settingsPath = join(CLAUDE_DIR, 'settings.json');
let settings = {};
if (existsSync(settingsPath)) {
  try { settings = JSON.parse(readFileSync(settingsPath, 'utf-8')); } catch {}
}
const perm = 'Bash(node ~/.claude/scripts/cpo.js *)';
if (!settings.permissions) settings.permissions = {};
if (!settings.permissions.allow) settings.permissions.allow = [];
if (!settings.permissions.allow.includes(perm)) {
  settings.permissions.allow.push(perm);
  writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
  console.log('  ✓ Permission added to ~/.claude/settings.json');
} else {
  console.log('  - Permission already exists, skipped');
}

console.log('');
console.log('✅ Install complete! Restart Claude Code CLI and use /cpo <your prompt>');
