import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// The game is hosted at /flip-rivals/, so every file must be found by a relative path.
const files = ['index.html', ...['css', 'js'].flatMap((d) => readdirSync(d, { recursive: true }).map((f) => join(d, f)))].filter((f) => /\.(html|css|js)$/.test(f));

test('every linked or imported file is relative and exists', () => {
  let checked = 0;
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const refs = file.endsWith('.js') ? [...text.matchAll(/^(?:import|export)[^;]*?from '([^']+)'/gm)]
      : [...text.matchAll(/(?:\b(?:src|href)=["']|url\(["']?)(?!data:|#)([^"')]+)/g)];
    for (const [, ref] of refs) {
      assert.ok(!/^(\/|[a-z]+:)/i.test(ref), `${file}: ${ref} is not relative`);
      assert.ok(existsSync(join(dirname(file), ref)), `${file}: ${ref} is missing`);
      checked++;
    }
  }
  assert.ok(checked > 30, `only ${checked} references found`);
});
