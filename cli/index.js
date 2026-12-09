#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_SRC = path.join(REPO_ROOT, '.claude', 'skills', 'Landing-Page-sanpham-dichvu');
const SKILL_SLUG = 'Landing-Page-sanpham-dichvu';

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function getTargets(ai, cwd) {
  const home = os.homedir();
  const map = {
    antigravity: path.join(home, '.gemini', 'config', 'skills', SKILL_SLUG),
    claude: path.join(cwd, '.claude', 'skills', SKILL_SLUG),
    cursor: path.join(cwd, '.cursor', 'skills', SKILL_SLUG),
    codex: path.join(cwd, '.codex', 'skills', SKILL_SLUG),
    windsurf: path.join(cwd, '.windsurf', 'skills', SKILL_SLUG),
    agents: path.join(cwd, '.agents', 'skills', SKILL_SLUG)
  };
  if (ai === 'all') return Object.entries(map);
  if (!map[ai]) {
    console.error('Unknown --ai target:', ai);
    console.error('Supported: antigravity | claude | cursor | codex | windsurf | agents | all');
    process.exit(1);
  }
  return [[ai, map[ai]]];
}

function main() {
  const args = process.argv.slice(2);
  const aiIdx = args.indexOf('--ai');
  const ai = aiIdx !== -1 && args[aiIdx + 1] ? args[aiIdx + 1].toLowerCase() : 'antigravity';
  const cwd = process.cwd();

  if (args.includes('--help') || args.includes('-h')) {
    console.log('Landing-Page-sanpham-dichvu Skill Installer');
    console.log('Usage: node cli/index.js --ai <antigravity|claude|cursor|codex|windsurf|agents|all>');
    process.exit(0);
  }

  for (const [name, dest] of getTargets(ai, cwd)) {
    copyDir(SKILL_SRC, dest);
    copyDir(path.join(REPO_ROOT, 'docs'), path.join(dest, 'docs'));
    copyDir(path.join(REPO_ROOT, 'src', 'ui-ux-pro-max', 'references'), path.join(dest, 'references'));
    copyDir(path.join(REPO_ROOT, 'src', 'ui-ux-pro-max', 'scripts'), path.join(dest, 'scripts'));
    copyDir(path.join(REPO_ROOT, 'projects', 'vercel-fullstack-starter'), path.join(dest, 'vercel-fullstack-starter'));
    console.log('[OK] Installed Landing-Page-sanpham-dichvu for ' + name + ' -> ' + dest);
  }
  console.log('Done! Read Guide.md & docs/CAU_TRUC_LANDING_PAGE_SANPHAM_DICHVU.md for full workflow.');
}

main();
