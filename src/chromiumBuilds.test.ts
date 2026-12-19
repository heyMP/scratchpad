import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { findExistingChromiumBuilds } from './utils.js';

test('discovers runnable cache entries in numeric order under a nested cache path', t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'picker-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const cache = path.join(tmp, 'chromium-1', 'cache');
  const binary = (revision: number) => path.join(cache, 'chromium-' + revision, 'bin', 'chrome');
  for (const revision of [9, 10]) {
    fs.mkdirSync(path.dirname(binary(revision)), { recursive: true });
    fs.writeFileSync(binary(revision), '', { mode: 0o755 });
  }
  fs.mkdirSync(binary(11), { recursive: true });
  assert.deepEqual(findExistingChromiumBuilds(binary(12)), [
    { build: 10, executablePath: binary(10) },
    { build: 9, executablePath: binary(9) },
  ]);
});
