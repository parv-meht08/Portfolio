import { Router } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { parseSubmission } from '../validate.js';

const WINDOW_MS = 15 * 60 * 1000;

export function connectRouter({
  saveSubmission,
  sendEmails,
  isDatabaseReady,
  clientIpHeader,
  rateLimitMax = 8,
}) {
  const router = Router();

  router.use(
    rateLimit({
      windowMs: WINDOW_MS,
      limit: rateLimitMax,
      keyGenerator: (req) => ipKeyGenerator((clientIpHeader && req.get(clientIpHeader)) || req.ip),
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: { message: 'That is a lot of letters. Please try again in 15 minutes.' } },
    }),
  );

  router.post('/', async (req, res) => {
    // Honeypot: people never see this field. Bots that fill it are told it worked.
    if (req.body?.website) {
      res.status(201).json({ ok: true });
      return;
    }

    const submission = parseSubmission(req.body);

    if (!isDatabaseReady()) {
      console.error('Connect form: the database is not connected.');
      res.status(503).json({ error: { message: 'Your letter could not be saved right now.' } });
      return;
    }

    const result = await saveSubmission(submission);

    // The answer is the same for new, returning and repeated submissions, so
    // nobody can use the form to find out who has written before.
    res.status(201).json({ ok: true });

    if (result.isDuplicate) {
      console.log('Connect form: repeat of a recent message, so no emails.');
    } else {
      sendEmails(submission, result).catch((error) =>
        console.error(`Connect form emails failed: ${error.message}`),
      );
    }
  });

  return router;
}
