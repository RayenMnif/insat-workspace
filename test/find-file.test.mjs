import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { findFile } from '../scripts/lib/find-file.mjs';

test('clean URLs find the exact file, then foo.html, then foo/index.html', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'find-file-'));
  t.after(() => rm(dir, { recursive: true }));
  const at = (name) => path.join(dir, name);
  await mkdir(at('gl'));
  await mkdir(at('docs'));
  await mkdir(at('empty'));
  for (const name of ['main.css', 'gl.html', 'gl/index.html', 'docs/index.html']) await writeFile(at(name), '');

  assert.equal(await findFile(at('main.css')), at('main.css'));
  assert.equal(await findFile(at('gl')), at('gl.html'));
  assert.equal(await findFile(at('docs')), at('docs/index.html'));
  assert.equal(await findFile(at('empty')), null);
  assert.equal(await findFile(at('missing')), null);
});
