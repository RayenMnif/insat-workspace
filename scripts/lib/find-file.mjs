import { stat } from 'node:fs/promises';
import path from 'node:path';

// The file a clean URL serves: the exact file, then foo.html, then foo/index.html.
export async function findFile(target) {
  for (const file of [target, `${target}.html`, path.join(target, 'index.html')]) {
    if ((await stat(file).catch(() => null))?.isFile()) return file;
  }
  return null;
}
