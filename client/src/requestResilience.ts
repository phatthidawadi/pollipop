export const SESSION_EXPIRED_MESSAGE = 'Session expired.';
export const NETWORK_ERROR_MESSAGE = 'Connection error — please try again';

export interface SubmitGuard {
  run: <T>(fn: () => Promise<T>) => Promise<T | undefined>;
  isPending: () => boolean;
}

/**
 * F-09b (AC-65): Synchronous in-flight submit lock preventing duplicate API requests
 * from rapid double-clicks even before React re-renders the disabled button state.
 */
export function createSubmitGuard(): SubmitGuard {
  let pending = false;

  return {
    isPending: () => pending,
    run: async <T>(fn: () => Promise<T>): Promise<T | undefined> => {
      if (pending) {
        return undefined;
      }
      pending = true;
      try {
        return await fn();
      } finally {
        pending = false;
      }
    },
  };
}

export function isNetworkError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const candidate = err as { code?: unknown; isNetworkError?: unknown; status?: unknown };
  return (
    candidate.isNetworkError === true ||
    candidate.code === 'NETWORK_ERROR' ||
    (candidate.status === 0 && candidate.code !== undefined)
  );
}

export function getUserFriendlyErrorMessage(err: unknown, fallback: string): string {
  if (isNetworkError(err)) {
    return NETWORK_ERROR_MESSAGE;
  }
  if (err && typeof err === 'object') {
    const candidate = err as { message?: unknown };
    if (typeof candidate.message === 'string' && candidate.message.trim().length > 0) {
      return candidate.message;
    }
  }
  return fallback;
}
