// Run: node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const strip = (s) => s.replace(/^import .*$/gm, '').replace(/export default \{[^}]*\};?/, '');
const api = strip(read('../njs/nh-ratings.js'));
const migration = strip(read('../njs/nh-migrate.js'));
const template = read('../default.conf.template');

function fakeFs(files) {
  return {
    readFileSync: (p) => { if (p in files) return files[p]; throw new Error('ENOENT'); },
    writeFileSync: (p, data, opts) => {
      if (opts && opts.flag === 'wx' && p in files) throw Object.assign(new Error('exists'), { code: 'EEXIST' });
      files[p] = data;
    },
    renameSync: (a, b) => { files[b] = files[a]; delete files[a]; },
    unlinkSync: (p) => { delete files[p]; },
    mkdirSync: () => {},
  };
}

function call(files, name, req) {
  const handler = new Function('fs', `${api}; return ${name};`)(fakeFs(files));
  let out;
  const logins = [];
  handler({
    args: {}, variables: {}, headersIn: {}, headersOut: {},
    return: (status, text) => { out = { status, body: JSON.parse(text) }; },
    subrequest: (uri, opts) => { logins.push(JSON.parse(opts.body)); },
    ...req,
  });
  return { ...out, logins };
}

const SECRET = '/data/nh/private/guest-password';
const CONFIG = '/data/nh/server-config.json';

test('the password is stored privately and never returned', () => {
  const files = {};
  const set = call(files, 'guestPassword', { method: 'POST', requestText: '{"password":"s3cret"}' });
  assert.equal(set.status, 200);
  assert.equal(files[SECRET], 's3cret');
  const get = call(files, 'guestPassword', { method: 'GET' });
  assert.deepEqual(get.body, { configured: true });
});

test('an empty password removes the stored one', () => {
  const files = { [SECRET]: 'old' };
  assert.equal(call(files, 'guestPassword', { method: 'POST', requestText: '{"password":""}' }).status, 200);
  assert.ok(!(SECRET in files));
});

test('a malformed request is refused', () => {
  for (const requestText of ['nope', '{}', '{"password":1}', `{"password":"${'a'.repeat(1025)}"}`]) {
    assert.equal(call({}, 'guestPassword', { method: 'POST', requestText }).status, 400);
  }
});

test('the guest login uses the private password', () => {
  const files = { [CONFIG]: '{"publicMode":true}', [SECRET]: 's3cret' };
  const res = call(files, 'guestSession', { variables: { nh_guest_password: 'from-env' } });
  assert.deepEqual(res.logins, [{ username: 'guest', password: 's3cret' }]);
});

test('migration moves the password out of the public file', () => {
  const files = { [CONFIG]: '{"publicMode":true,"guestPassword":"s3cret","appName":"a\\u003c/script>"}' };
  new Function('fs', 'console', migration)(fakeFs(files), { log: () => {} });
  assert.equal(files[SECRET], 's3cret');
  assert.ok(!files[CONFIG].includes('guestPassword'));
  assert.ok(!files[CONFIG].includes('<'));
  assert.equal(JSON.parse(files[CONFIG]).publicMode, true);
});

test('nginx never serves the private folder and guards the route', () => {
  assert.match(template, /location \^~ \/_nh\/data\/private \{\s*return 404;/);
  assert.match(template, /location = \/_nh\/api\/guest-password \{\s*auth_request \/_nh\/admincheck;/);
});

test('the public config never carries the password', () => {
  let body;
  const files = { [CONFIG]: '{"publicMode":true,"guestPassword":"s3cret","appName":"a</script>"}' };
  const handler = new Function('fs', `${api}; return publicConfig;`)(fakeFs(files));
  handler({ headersOut: {}, return: (status, text) => { body = text; } });
  assert.ok(!body.includes('s3cret') && !body.includes('<'));
  assert.equal(JSON.parse(body).publicMode, true);
});

test('migration keeps a newer private password', () => {
  const files = { [CONFIG]: '{"guestPassword":"stale"}', [SECRET]: 'new' };
  new Function('fs', 'console', migration)(fakeFs(files), { log: () => {} });
  assert.equal(files[SECRET], 'new');
  assert.ok(!files[CONFIG].includes('stale'));
});
