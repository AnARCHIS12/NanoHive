// Run: node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../theme/abs3-theme.js', import.meta.url), 'utf8');
const serialize = new Function(`${source.match(/function serializeForScript[\s\S]*?\n  }/)[0]}; return serializeForScript;`)();

test('published settings cannot close the inline script tag', () => {
  const value = { appName: '</script><script>alert(1)</script>', logoUrl: 'https://x<!--#' };
  const out = serialize(value);
  assert.ok(!out.includes('<'));
  assert.deepEqual(JSON.parse(out), value);
});
