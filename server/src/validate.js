const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

const LIMITS = { email: 254, name: 80, message: 2000 };

/** Control characters except tab and new line. */
const CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F\u2028\u2029]/g;

export class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
}

function readText(body, field) {
  const value = body[field] ?? '';
  // Also stops objects such as { "$gt": "" } reaching a database query.
  if (typeof value !== 'string') throw new ValidationError(field, `Enter the ${field} as text.`);
  const text = value.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim();
  if (text.length > LIMITS[field]) {
    throw new ValidationError(field, `Keep the ${field} under ${LIMITS[field]} characters.`);
  }
  return text;
}

export function parseSubmission(body) {
  const source = body && typeof body === 'object' ? body : {};
  const email = readText(source, 'email').toLowerCase();
  if (!EMAIL.test(email)) {
    throw new ValidationError('email', 'Add an email like name@example.com so I can reply.');
  }
  return {
    email,
    name: readText(source, 'name').replace(/\s+/g, ' '),
    message: readText(source, 'message'),
  };
}
