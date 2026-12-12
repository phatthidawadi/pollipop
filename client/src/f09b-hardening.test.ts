import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  createSubmitGuard,
  NETWORK_ERROR_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  isNetworkError,
  getUserFriendlyErrorMessage,
} from './requestResilience';
import { apiRequest, apiFetchRaw, registerUnauthorizedHandler } from './api';
import authSrc from './AuthContext.tsx?raw';
import appSrc from './App.tsx?raw';

describe('Feature F-09b: Edge-Case Hardening — Double-Submit Guard, 401 Session Timeout & Network Retry (AC-65, AC-66 / TEST-67, TEST-68)', () => {
  afterEach(() => {
    registerUnauthorizedHandler(null);
    vi.restoreAllMocks();
  });

  it('TEST-67 / AC-65: Double-submit guard blocks rapid duplicate calls while in-flight and unlocks on settle', async () => {
    const guard = createSubmitGuard();
    let resolveFirst!: (val: string) => void;
    const handler = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveFirst = resolve;
        })
    );

    expect(guard.isPending()).toBe(false);

    // Simulate rapid double-click (two synchronous invocations before first settles)
    const firstPromise = guard.run(handler);
    const secondPromise = guard.run(handler);

    expect(guard.isPending()).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(await secondPromise).toBeUndefined();

    // Resolve first call -> guard unlocks
    resolveFirst('ok');
    expect(await firstPromise).toBe('ok');
    expect(guard.isPending()).toBe(false);

    // After unlock, a new call is allowed; if it rejects, guard still unlocks
    const failingHandler = vi.fn().mockRejectedValue(new Error('temporary error'));
    await expect(guard.run(failingHandler)).rejects.toThrow('temporary error');
    expect(guard.isPending()).toBe(false);

    // Retry after failure succeeds
    const retryHandler = vi.fn().mockResolvedValue('recovered');
    expect(await guard.run(retryHandler)).toBe('recovered');
    expect(retryHandler).toHaveBeenCalledTimes(1);

    // Verify submit forms in App.tsx wire submit guard protection
    expect(appSrc).toContain('createSubmitGuard');
  });

  it('TEST-68a / AC-66: 401 on authenticated API call invokes session-expired handler; 401 on /api/auth/login does not', async () => {
    expect(SESSION_EXPIRED_MESSAGE).toBe('Session expired.');

    const onUnauthorized = vi.fn();
    registerUnauthorizedHandler(onUnauthorized);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } }),
      })
    );

    // Authenticated endpoint 401 -> triggers session-expired handler
    await expect(apiRequest('/api/surveys')).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledWith({
      path: '/api/surveys',
      message: 'Session expired.',
    });

    // Login endpoint 401 (bad password) -> must NOT trigger session-expired redirect
    onUnauthorized.mockClear();
    await expect(
      apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'a@b.c', password: 'bad' }) })
    ).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).not.toHaveBeenCalled();

    // Verify AuthContext registers unauthorized handler and LoginPage renders session-expired toast
    expect(authSrc).toContain('registerUnauthorizedHandler');
    expect(appSrc).toContain('session-expired-toast');
  });

  it('TEST-68b / AC-66: Network failure throws structured NETWORK_ERROR with user-friendly retry message without crashing UI', async () => {
    expect(NETWORK_ERROR_MESSAGE).toBe('Connection error — please try again');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    let caught: unknown;
    try {
      await apiRequest('/api/surveys');
    } catch (err) {
      caught = err;
    }

    expect(caught).toMatchObject({
      code: 'NETWORK_ERROR',
      message: 'Connection error — please try again',
      status: 0,
      isNetworkError: true,
    });
    expect(isNetworkError(caught)).toBe(true);
    expect(getUserFriendlyErrorMessage(caught, 'Fallback')).toBe('Connection error — please try again');
    expect(getUserFriendlyErrorMessage({ message: 'Custom API error' }, 'Fallback')).toBe('Custom API error');

    // Verify apiFetchRaw (used by CSV export) also shares 401 handler + NETWORK_ERROR resilience
    await expect(apiFetchRaw('/api/surveys/s1/export?type=summary')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      message: 'Connection error — please try again',
      isNetworkError: true,
    });

    const onUnauthorized = vi.fn();
    registerUnauthorizedHandler(onUnauthorized);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
      })
    );
    const rawRes = await apiFetchRaw('/api/surveys/s1/export?type=summary');
    expect(rawRes.status).toBe(401);
    expect(onUnauthorized).toHaveBeenCalledWith({
      path: '/api/surveys/s1/export?type=summary',
      message: 'Session expired.',
    });

    // Verify App.tsx uses apiFetchRaw in CSV export and AuthContext preserves user on transient network error
    expect(appSrc).toContain('apiFetchRaw(`/api/surveys/${id}/export?type=${type}`)');
    expect(authSrc).toContain('isNetworkError(err) && hadSessionRef.current');
  });
});
