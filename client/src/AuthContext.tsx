import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiRequest, registerUnauthorizedHandler } from './api';
import { isNetworkError } from './requestResilience';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'OWNER' | 'RESPONDENT';
  department: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  login: (email: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const hadSessionRef = useRef<boolean>(false);
  const userRef = useRef<UserProfile | null>(null);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: UserProfile }>('/api/auth/me');
      hadSessionRef.current = true;
      userRef.current = data.user;
      setUser(data.user);
      return data.user;
    } catch (err) {
      // F-09b (AC-66): Keep active user state intact on transient network failure
      if (isNetworkError(err) && hadSessionRef.current) {
        return userRef.current;
      }
      userRef.current = null;
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // F-09b (AC-66): Global 401 session-expiry handler -> clear user (ProtectedRoute redirects to /login) & show toast
    registerUnauthorizedHandler(({ path, message }) => {
      const wasLoggedIn = hadSessionRef.current;
      const isInitialBootMeCheck = path === '/api/auth/me' && !wasLoggedIn;
      if (isInitialBootMeCheck) return;
      hadSessionRef.current = false;
      userRef.current = null;
      setUser(null);
      setSessionExpiredMessage(message);
    });
    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    refreshSession();

    // AC-38: Prevent Browser Back/Forward Cache (bfcache) from showing stale authenticated screens after Logout
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        refreshSession();
      }
    };
    const handlePopState = () => {
      refreshSession();
    };

    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [refreshSession]);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{ user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    hadSessionRef.current = true;
    userRef.current = data.user;
    setSessionExpiredMessage(null);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    hadSessionRef.current = false;
    userRef.current = null;
    setSessionExpiredMessage(null);
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionExpiredMessage,
        clearSessionExpiredMessage,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

