/** Keys (in the common namespace) for failures where the server gave no message of its own. */
export type ErrorFallbackKey = 'errors.network' | 'errors.timeout' | 'errors.server' | 'errors.unknown';

interface HttpFailure {
  isAxiosError?: boolean;
  code?: string;
  response?: { status?: number; data?: unknown };
  config?: { url?: string };
}

const TIMEOUT_CODES = new Set(['ECONNABORTED', 'ETIMEDOUT']);
const LOGIN_URL = '/auth/login';

function serverMessage(data: unknown): string | undefined {
  const message = (data as { message?: unknown } | null | undefined)?.message;
  return typeof message === 'string' && message.trim() ? message : undefined;
}

/**
 * What to show the user for a failed request: the server's own message (it already says what went wrong and
 * what to do, in the screen's language), or an explanation of why there is no answer at all.
 */
export function errorMessage(err: unknown, t: (key: ErrorFallbackKey) => string): string {
  const failure = (err ?? {}) as HttpFailure;
  const fromServer = serverMessage(failure.response?.data);
  if (fromServer) return fromServer;
  if (failure.isAxiosError && TIMEOUT_CODES.has(failure.code ?? '')) return t('errors.timeout');
  if (failure.isAxiosError && !failure.response) return t('errors.network');
  if ((failure.response?.status ?? 0) >= 500) return t('errors.server');
  return t('errors.unknown');
}

/** A 401 outside the login form means the session ended; on the login form it is just a wrong password. */
export function signsOut(err: unknown): boolean {
  const failure = (err ?? {}) as HttpFailure;
  return failure.response?.status === 401 && failure.config?.url !== LOGIN_URL;
}
