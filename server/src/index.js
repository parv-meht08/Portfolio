import { createApp } from './app.js';
import { config } from './config.js';
import { connectToDatabase, isDatabaseReady } from './db.js';
import { saveSubmission } from './services/contacts.js';
import { createMailer } from './services/mailer.js';

const SHUTDOWN_LIMIT_MS = 20_000;

const mailer = createMailer(config.mail);
const emailsInProgress = new Set();

function sendEmails(...args) {
  const job = mailer(...args).finally(() => emailsInProgress.delete(job));
  emailsInProgress.add(job);
  return job;
}

const app = createApp({
  clientUrl: config.clientUrl,
  isProduction: config.isProduction,
  clientIpHeader: config.clientIpHeader,
  isDatabaseReady,
  saveSubmission,
  sendEmails,
});

const server = app.listen(config.port, (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(
      `Port ${config.port} is already in use. The server may already be running in another terminal: stop it with Ctrl+C, or set a different PORT in server/.env.`,
    );
    process.exit(1);
  }
  if (error) throw error;
  console.log(`API ready on http://localhost:${config.port}`);
  connectToDatabase(config.mongoUri);
});

// Hosts stop the server on every deploy. Finish sending emails before leaving.
async function shutDown() {
  setTimeout(() => process.exit(1), SHUTDOWN_LIMIT_MS).unref();
  await new Promise((resolve) => {
    server.close(resolve);
    server.closeIdleConnections();
  });
  await Promise.allSettled(emailsInProgress);
  process.exit(0);
}

process.once('SIGTERM', shutDown);
process.once('SIGINT', shutDown);
