#!/usr/bin/env node
// The plugin runs the committed dist/index.js directly, so it must match the source.
// In CI, fail when a fresh build differs from what is committed. Locally, fail when dist/ was built
// with other dependency versions than CI uses, since CI would then reject it.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const versions = (file) => JSON.parse(readFileSync(file, 'utf8')).packages;
const locked = versions('.github/lock/package-lock.json');
const drifted = Object.entries(versions('node_modules/.package-lock.json'))
  .filter(([path, { version }]) => locked[path]?.version !== version);
if (drifted.length) {
  console.error(`${drifted.length} installed packages differ from .github/lock/, so CI would reject this dist/.\nRun "npm run setup", then "npm run check" again. (Changed dependencies on purpose? Run "npm run lock" first.)`);
  process.exit(1);
}

const changed = execSync('git status --porcelain -- dist', { encoding: 'utf8' }).trim();
if (!changed) {
  console.log('dist/ matches the source.');
} else if (process.env.CI) {
  console.error(`dist/ is out of date. Run "npm run build" and commit the result.\n${changed}`);
  process.exit(1);
} else {
  console.log('dist/ was rebuilt: commit it together with your source changes.');
}
