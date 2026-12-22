// Run: node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../njs/nh-ratings.js', import.meta.url), 'utf8')
  .replace(/^import .*$/gm, '')
  .replace(/export default \{[^}]*\};?/, '');

function load(files) {
  const fs = { readFileSync: (p) => { if (p in files) return files[p]; throw new Error('ENOENT'); } };
  return new Function('fs', `${source}; return prefs;`)(fs);
}

function call(prefs, method, id, username, body) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  let out;
  prefs({
    method,
    requestText: body,
    variables: { nh_public_mode: 'true', nh_guest_username: 'guest' },
    headersIn: { Authorization: `Bearer ${b64({})}.${b64({ userId: id, username })}.sig` },
    headersOut: {},
    return: (status, text) => { out = { status, body: JSON.parse(text) }; },
  });
  return out;
}

const files = {
  '/data/nh/prefs.json': JSON.stringify({ v: 1, users: {
    g1: { ts: 1, settings: { accentColor: '#ff0000' } },
    u1: { ts: 1, settings: { accentColor: '#b22222' } },
  } }),
};

test('guest leftovers are not served in Public Mode', () => {
  const res = call(load(files), 'GET', 'g1', 'guest');
  assert.equal(res.status, 200);
  assert.equal(res.body.settings, null);
});

test('the cached guest id is recognised without a username claim', () => {
  const prefs = load({ ...files, '/data/nh/guest-session.json': JSON.stringify({ user: { id: 'g1' } }) });
  assert.equal(call(prefs, 'GET', 'g1', 'x').body.settings, null);
});

test('other accounts keep their own theme', () => {
  assert.deepEqual(call(load(files), 'GET', 'u1', 'alice').body.settings, { accentColor: '#b22222' });
});

test('guest writes stay blocked', () => {
  assert.equal(call(load(files), 'POST', 'g1', 'guest', '{"settings":{}}').status, 403);
});
