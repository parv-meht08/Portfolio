import mongoose from 'mongoose';
import { Contact } from './models/Contact.js';

const RETRY_MS = 15_000;

let hasIndexes = false;

// Fail straight away while disconnected instead of queueing requests.
mongoose.set('bufferCommands', false);

/** Keeps trying in the background, so the API still starts if Atlas is down. */
export async function connectToDatabase(uri) {
  if (!uri) {
    console.warn('MONGODB_URI is not set in server/.env. The connect form cannot save entries.');
    return;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8_000 });
    // Saving relies on the unique email index, so nothing is accepted before
    // it exists.
    await Contact.createIndexes();
    hasIndexes = true;
    console.log('MongoDB connected');
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}. Retrying in 15 seconds.`);
    setTimeout(() => connectToDatabase(uri), RETRY_MS).unref();
  }
}

export const isDatabaseReady = () => hasIndexes && mongoose.connection.readyState === 1;
