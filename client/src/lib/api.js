import { profile } from '../data/portfolio.js';

const baseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

// Free hosts put idle servers to sleep, and waking one can take a minute.
const TIMEOUT_MS = 75_000;

/** Carries a message that is safe to show, and the field it belongs to. */
export class ApiError extends Error {
  constructor(message, field) {
    super(message);
    this.field = field;
  }
}

export async function sendLetter(letter) {
  let response;
  try {
    response = await fetch(`${baseUrl}/api/connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(letter),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new ApiError(
      `I couldn't reach the server. Your letter is still here: try again, or email ${profile.email}.`,
    );
  }
  if (response.ok) return;

  const { error } = await response.json().catch(() => ({}));
  if (response.status < 500 && error?.message) throw new ApiError(error.message, error.field);
  throw new ApiError(
    `Your letter couldn't be saved. It's still here: try again, or email ${profile.email}.`,
  );
}

/** Wakes a sleeping server early, so sending feels instant. */
export function wakeServer() {
  if (baseUrl) fetch(`${baseUrl}/api/health`).catch(() => {});
}
