import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createApp } from '../src/app.js';
import { buildNotification, buildThankYou } from '../src/services/mailer.js';

let server;
let url;
let saved;
let mailed;
let ready;
let result;
let mailFails;

const listen = (options = {}) =>
  new Promise((resolve) => {
    const app = createApp({
      clientUrl: 'http://site.test',
      rateLimitMax: 100,
      isDatabaseReady: () => ready,
      saveSubmission: async (submission) => {
        saved.push(submission);
        return result;
      },
      sendEmails: async (submission) => {
        mailed.push(submission);
        if (mailFails) throw new Error('mail is down');
      },
      ...options,
    });
    const instance = app.listen(0, () => resolve(instance));
  });

const post = (body, base = url) =>
  fetch(`${base}/api/connect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

before(async () => {
  server = await listen();
  url = `http://localhost:${server.address().port}`;
});
after(() => server.close());
beforeEach(() => {
  saved = [];
  mailed = [];
  ready = true;
  mailFails = false;
  result = { isDuplicate: false, isReturning: false, shouldThank: true };
});

test('saves a cleaned-up submission and sends the emails', async () => {
  const res = await post({
    email: ' Asha@Example.com ',
    name: ' Asha\n Rao ',
    message: 'Hi\r\nthere\u0000',
  });
  assert.equal(res.status, 201);
  const expected = { email: 'asha@example.com', name: 'Asha Rao', message: 'Hi\nthere' };
  assert.deepEqual(saved, [expected]);
  assert.deepEqual(mailed, [expected]);
});

test('only the email is required', async () => {
  assert.equal((await post({ email: 'a@b.co' })).status, 201);
});

test('rejects bad input and names the field', async () => {
  const cases = [
    [{}, 'email'],
    [{ email: 'nope' }, 'email'],
    [{ email: { $gt: '' } }, 'email'],
    [{ email: 'a@b.co', name: 'x'.repeat(81) }, 'name'],
    [{ email: 'a@b.co', message: 'x'.repeat(2001) }, 'message'],
  ];
  for (const [body, field] of cases) {
    const res = await post(body);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.field, field);
  }
  assert.equal((await post('{broken')).status, 400);
  assert.equal(saved.length, 0);
});

test('drops honeypot submissions but reports success', async () => {
  assert.equal((await post({ email: 'bot@spam.co', website: 'http://spam.co' })).status, 201);
  assert.equal(saved.length, 0);
});

test('still succeeds when email fails', async () => {
  mailFails = true;
  assert.equal((await post({ email: 'a@b.co' })).status, 201);
  assert.equal(saved.length, 1);
});

test('a repeated message succeeds without more emails', async () => {
  result = { isDuplicate: true, isReturning: true, shouldThank: false };
  assert.equal((await post({ email: 'a@b.co' })).status, 201);
  assert.equal(mailed.length, 0);
});

test('returns 503 while the database is down', async () => {
  ready = false;
  assert.equal((await post({ email: 'a@b.co' })).status, 503);
});

test('limits how often one visitor can post', async () => {
  const limited = await listen({ rateLimitMax: 2 });
  const base = `http://localhost:${limited.address().port}`;
  const codes = [];
  for (let i = 0; i < 3; i += 1) codes.push((await post({ email: 'a@b.co' }, base)).status);
  limited.close();
  assert.deepEqual(codes, [201, 201, 429]);
});

test('only allows the site origin', async () => {
  const res = await fetch(`${url}/api/health`, { headers: { Origin: 'http://evil.test' } });
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://site.test');
});

test('emails escape HTML, reply to the visitor and never relay adverts', () => {
  const visitor = { email: 'a@b.co', name: 'Win at evil.com', message: '<img src=x>' };
  const note = buildNotification(visitor, { from: 'me@x.co', to: 'me@x.co' });
  assert.equal(note.replyTo.address, 'a@b.co');
  assert.ok(!note.html.includes('<img'));
  const thanks = buildThankYou(visitor, { from: 'me@x.co' });
  assert.ok(!thanks.text.includes('evil.com') && !thanks.text.includes('<img'));
  assert.ok(
    buildThankYou({ ...visitor, name: 'Asha' }, { from: 'me@x.co' }).text.includes('Hi Asha,'),
  );
});
