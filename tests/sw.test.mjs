// Le service worker doit lister la version actuelle de tous les fichiers (mode hors ligne).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

test('sw.js est à jour', () => {
  const out = execFileSync(process.execPath, [new URL('../tools/gen-sw.mjs', import.meta.url).pathname, '--check'], { encoding: 'utf8' });
  assert.match(out, /à jour/);
});
