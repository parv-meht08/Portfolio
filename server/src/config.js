import 'dotenv/config';

const {
  PORT = '5000',
  NODE_ENV,
  CLIENT_URL = 'http://localhost:5180',
  MONGODB_URI,
  SMTP_HOST = 'smtp.gmail.com',
  SMTP_PORT = '465',
  SMTP_USER,
  SMTP_PASS,
  BREVO_API_KEY,
  MAIL_FROM,
  NOTIFY_EMAIL,
  // Set by Render on its servers.
  RENDER,
} = process.env;

export const config = {
  port: Number(PORT),
  isProduction: NODE_ENV === 'production',
  // Browsers send origins without a trailing slash.
  clientUrl: CLIENT_URL.replace(/\/+$/, ''),
  // Render sits behind Cloudflare, which puts the visitor's address here and
  // overwrites anything a visitor sends in its place.
  clientIpHeader: RENDER ? 'cf-connecting-ip' : undefined,
  mongoUri: MONGODB_URI,
  mail: {
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    user: SMTP_USER,
    // Google shows app passwords with spaces. They are not part of it.
    pass: SMTP_HOST === 'smtp.gmail.com' ? SMTP_PASS?.replace(/\s/g, '') : SMTP_PASS,
    brevoApiKey: BREVO_API_KEY,
    from: MAIL_FROM || SMTP_USER,
    notify: NOTIFY_EMAIL || MAIL_FROM || SMTP_USER,
  },
};
