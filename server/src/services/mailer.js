import nodemailer from 'nodemailer';
import { brevoTransport } from './brevo.js';

const escapeHtml = (text) =>
  text.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );

// Email clients need inline styles. Colours match the site.
const layout = (body) =>
  `<div style="background:#e6ede7;padding:32px 16px"><div style="max-width:560px;margin:0 auto;background:#fff;border-left:4px solid #ffb52e;padding:32px;font:16px/1.6 Arial,sans-serif;color:#14201c">${body}</div></div>`;

const paragraph = (text) => `<p style="margin:0 0 16px">${escapeHtml(text)}</p>`;

export function buildNotification({ email, name, message }, { isReturning, from, to }) {
  const who = name || email;
  const lines = [
    `Name: ${name || 'Not given'}`,
    `Email: ${email}`,
    ...(isReturning ? ['They have written to you before.'] : []),
  ];
  const note = message || 'No message.';
  return {
    from: { name: 'Portfolio', address: from },
    to,
    replyTo: name ? { name, address: email } : email,
    subject: `${who} wants to connect`,
    text: `${lines.join('\n')}\n\n${note}\n\nReply to this email to answer them.`,
    html: layout(
      lines.map(paragraph).join('') +
        `<p style="margin:24px 0;white-space:pre-wrap;font-size:18px">${escapeHtml(note)}</p>` +
        paragraph('Reply to this email to answer them.'),
    ),
  };
}

// Anyone can type any address, so this email never repeats the message, and
// only greets by name when it looks like one (no links or adverts).
const looksLikeName = (name) => /^[\p{L}\p{M}][\p{L}\p{M}' -]{0,39}$/u.test(name);

export function buildThankYou({ email, name }, { from, replyTo }) {
  const lines = [
    looksLikeName(name) ? `Hi ${name},` : 'Hi there,',
    'Thank you for getting in touch through my portfolio. Your note reached me, and I will write back soon.',
    'If you did not send this, you can ignore this email.',
  ];
  return {
    from: { name: 'Parv Mehta', address: from },
    to: email,
    // Mail services may send from an address of their own.
    replyTo,
    subject: 'Thank you for getting in touch',
    text: `${lines.join('\n\n')}\n\nParv Mehta`,
    html: layout(`${lines.map(paragraph).join('')}<strong>Parv Mehta</strong>`),
    headers: { 'Auto-Submitted': 'auto-replied' },
  };
}

function createTransport({ host, port, user, pass, brevoApiKey }) {
  if (brevoApiKey) return nodemailer.createTransport(brevoTransport(brevoApiKey));
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    // Never send the password unencrypted to a real mail server.
    requireTLS: port !== 465 && host !== 'localhost',
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

export function createMailer(settings) {
  const { user, pass, brevoApiKey, from, notify } = settings;
  const isConfigured = Boolean(from && notify && (brevoApiKey || (user && pass)));
  if (!isConfigured) console.warn('Email is not set up in server/.env, so none will be sent.');
  const transport = createTransport(settings);

  /** Never throws: a saved entry matters more than its emails. */
  return async function sendEmails(submission, { isReturning, shouldThank }) {
    if (!isConfigured) return;
    const jobs = { notification: buildNotification(submission, { isReturning, from, to: notify }) };
    if (shouldThank) jobs['thank-you'] = buildThankYou(submission, { from, replyTo: notify });
    else console.log('No thank-you email: this address had one in the last 24 hours.');

    await Promise.all(
      Object.entries(jobs).map(([kind, email]) =>
        transport
          .sendMail(email)
          // Accepted is not delivered: the id finds the email in Brevo's own logs.
          .then((info) => console.log(`Accepted the ${kind} email: ${info?.messageId ?? 'no id'}`))
          .catch((error) => console.error(`Could not send the ${kind} email: ${error.message}`)),
      ),
    );
  };
}
