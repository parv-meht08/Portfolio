const ENDPOINT = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 20_000;

const toPerson = (value) =>
  typeof value === 'string'
    ? { email: value }
    : { email: value.address, ...(value.name && { name: value.name }) };

/**
 * A Nodemailer transport that sends through Brevo's web API instead of SMTP.
 * Render's free plan blocks the usual mail ports, but not HTTPS.
 */
export function brevoTransport(apiKey, { fetch = globalThis.fetch } = {}) {
  const deliver = async ({ from, to, replyTo, subject, text, html, headers }) => {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: toPerson(from),
        to: [toPerson(to)],
        replyTo: toPerson(replyTo),
        subject,
        textContent: text,
        htmlContent: html,
        ...(Object.keys(headers ?? {}).length > 0 && { headers }),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      const { message } = await response.json().catch(() => ({}));
      throw new Error(`Brevo answered ${response.status}: ${message ?? 'no details'}`);
    }
    const { messageId } = await response.json().catch(() => ({}));
    return { accepted: [toPerson(to).email], messageId };
  };

  return {
    name: 'brevo',
    version: '1.0.0',
    send(mail, callback) {
      deliver(mail.data).then((info) => callback(null, info), callback);
    },
  };
}
