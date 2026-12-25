import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import nodemailer from 'nodemailer';
import { createApp } from '../src/app.js';
import { brevoTransport } from '../src/services/brevo.js';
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

test('behind Render, each visitor has their own limit', async () => {
  const limited = await listen({ rateLimitMax: 1, clientIpHeader: 'cf-connecting-ip' });
  const send = (ip) =>
    fetch(`http://localhost:${limited.address().port}/api/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
      body: JSON.stringify({ email: 'a@b.co' }),
    }).then(({ status }) => status);
  const codes = [await send('203.0.113.1'), await send('203.0.113.1'), await send('203.0.113.2')];
  limited.close();
  assert.deepEqual(codes, [201, 429, 201]);
});

test('sends through the Brevo API and reports its errors', async () => {
  let request;
  let ok = true;
  const fakeFetch = async (url, options) => {
    request = { url, ...options, body: JSON.parse(options.body) };
    return ok
      ? new Response('{"messageId":"1"}', { status: 201 })
      : new Response('{"message":"Key not found"}', { status: 401 });
  };
  const transport = nodemailer.createTransport(brevoTransport('key', { fetch: fakeFetch }));
  const email = buildNotification(
    { email: 'a@b.co', name: 'Asha', message: 'Hi' },
    { from: 'me@x.co', to: 'owner@x.co' },
  );
  assert.equal((await transport.sendMail(email)).messageId, '1');
  assert.equal(request.headers['api-key'], 'key');
  assert.deepEqual(request.body.to, [{ email: 'owner@x.co' }]);
  assert.deepEqual(request.body.replyTo, { email: 'a@b.co', name: 'Asha' });
  assert.ok(request.body.textContent.includes('Hi'));
  // Brevo rejects an empty headers object, which Nodemailer adds by itself.
  assert.ok(!('headers' in request.body));
  await transport.sendMail(
    buildThankYou({ email: 'a@b.co', name: 'Asha' }, { from: 'me@x.co', replyTo: 'owner@x.co' }),
  );
  assert.deepEqual(request.body.headers, { 'Auto-Submitted': 'auto-replied' });
  ok = false;
  await assert.rejects(transport.sendMail(email), /401: Key not found/);
});
