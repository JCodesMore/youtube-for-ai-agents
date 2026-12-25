#!/usr/bin/env node
// Install the exact dependency versions CI builds with, so a local build of dist/ matches CI's.
// A plain `npm install` resolves newer ones, because the lockfile lives outside the root (see
// AGENTS.md). Run it after cloning, and again when .github/lock/ changes.
import { execSync } from 'node:child_process';
import { copyFileSync, rmSync } from 'node:fs';

const ROOT_LOCK = 'package-lock.json';
copyFileSync('.github/lock/package-lock.json', ROOT_LOCK);
try {
  execSync('npm ci --no-audit --no-fund', { stdio: 'inherit' });
} finally {
  rmSync(ROOT_LOCK, { force: true });
}
