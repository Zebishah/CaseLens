const key = 'caselens:auth-feedback';

export const authFeedbackMessages = {
  'signed-in': 'Signed in successfully. Welcome to your workspace.',
  'demo-opened': 'Your read-only demo is ready.',
  'password-set': 'Password saved. Your workspace is ready.',
} as const;

type AuthFeedbackCode = keyof typeof authFeedbackMessages;

// Only fixed, non-sensitive messages are persisted across navigation.
export function queueAuthFeedback(code: AuthFeedbackCode) {
  try { sessionStorage.setItem(key, JSON.stringify({ code, expiresAt: Date.now() + 60_000 })); } catch { /* Feedback must never block authentication. */ }
}

export function consumeAuthFeedback(): string | null {
  try {
    const raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (typeof value.expiresAt !== 'number' || value.expiresAt <= Date.now() || !Object.prototype.hasOwnProperty.call(authFeedbackMessages, value.code)) return null;
    return authFeedbackMessages[value.code as AuthFeedbackCode];
  } catch { return null; }
}
