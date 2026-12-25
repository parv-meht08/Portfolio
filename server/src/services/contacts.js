import { Contact } from '../models/Contact.js';

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const THANK_YOU_INTERVAL_MS = 24 * 60 * 60 * 1000;
const MAX_SUBMISSIONS = 50;

/**
 * Saves a submission and says which emails it deserves.
 * - The same message sent again within ten minutes is treated as a double click.
 * - One address gets at most one thank-you a day, so the form cannot be used
 *   to flood somebody else's inbox.
 */
export async function saveSubmission({ email, name, message }, now = new Date()) {
  const save = () =>
    Contact.findOneAndUpdate(
      {
        email,
        submissions: {
          $not: {
            $elemMatch: {
              message,
              submittedAt: { $gt: new Date(now.getTime() - DUPLICATE_WINDOW_MS) },
            },
          },
        },
      },
      {
        ...(name && { $set: { name } }),
        $push: {
          submissions: { $each: [{ message, submittedAt: now }], $slice: -MAX_SUBMISSIONS },
        },
      },
      { upsert: true, returnDocument: 'after' },
    );

  let contact;
  try {
    contact = await save();
  } catch (error) {
    if (error.code !== 11000) throw error;
    // The address already exists: either this is a repeat of the same message,
    // or two first-time requests arrived together. Trying again tells them apart.
    try {
      contact = await save();
    } catch (retryError) {
      if (retryError.code !== 11000) throw retryError;
      return { isDuplicate: true, isReturning: true, shouldThank: false };
    }
  }

  // Claimed in one step, so parallel requests cannot both send a thank-you.
  const claimed = await Contact.updateOne(
    {
      email,
      $or: [
        { thankedAt: { $exists: false } },
        { thankedAt: { $lt: new Date(now.getTime() - THANK_YOU_INTERVAL_MS) } },
      ],
    },
    { $set: { thankedAt: now } },
  );

  return {
    isDuplicate: false,
    isReturning: contact.submissions.length > 1,
    shouldThank: claimed.modifiedCount === 1,
  };
}
