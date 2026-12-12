import { NETWORK_ERROR_MESSAGE, SESSION_EXPIRED_MESSAGE } from './requestResilience';

const API_BASE = import.meta.env.VITE_API_URL || '';

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: { field: string; message: string }[];
  status?: number;
  isNetworkError?: boolean;
}

export interface UnauthorizedEvent {
  path: string;
  message: string;
}

type UnauthorizedHandler = (event: UnauthorizedEvent) => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export async function apiFetchRaw(path: string, options: RequestInit = {}): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      cache: 'no-store',
    });
  } catch {
    const networkErr: ApiErrorShape = {
      code: 'NETWORK_ERROR',
      message: NETWORK_ERROR_MESSAGE,
      status: 0,
      isNetworkError: true,
    };
    throw networkErr;
  }

  if (
    res.status === 401 &&
    path !== '/api/auth/login' &&
    path !== '/api/auth/logout' &&
    unauthorizedHandler
  ) {
    unauthorizedHandler({ path, message: SESSION_EXPIRED_MESSAGE });
  }

  return res;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await apiFetchRaw(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err: ApiErrorShape = data?.error || {
      code: 'UNKNOWN_ERROR',
      message: 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ',
    };
    err.status = res.status;
    throw err;
  }

  return data as T;
}

