import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface AdminAuthContextValue {
  checking: boolean;
  authenticated: boolean;
  envOverrideActive: boolean;
  passwordUpdatedAt: string | null;
  login: (
    password: string,
    rememberMe: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  adminFetch: (url: string, init?: RequestInit) => Promise<Response>;
  refreshSession: () => Promise<void>;
  setTokenDirectly: (token: string, updatedAt?: string) => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [envOverrideActive, setEnvOverrideActive] = useState(false);
  const [passwordUpdatedAt, setPasswordUpdatedAt] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    setChecking(true);
    try {
      const headers: Record<string, string> = {};
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/admin/auth/session', {
        credentials: 'include',
        cache: 'no-store',
        headers,
      });
      if (res.ok) {
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
        setEnvOverrideActive(Boolean(data.envOverrideActive));
        setPasswordUpdatedAt(data.passwordUpdatedAt || null);
      } else {
        setAuthenticated(false);
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setChecking(false);
    }
  }, [authToken]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (password: string, rememberMe: boolean) => {
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ password, rememberMe }),
      });
      let data: { error?: string; token?: string; envOverrideActive?: boolean; passwordUpdatedAt?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (!res.ok) {
        return { ok: false, error: data.error || 'Authentication failed.' };
      }
      setAuthToken(data.token || null);
      setAuthenticated(true);
      setEnvOverrideActive(Boolean(data.envOverrideActive));
      setPasswordUpdatedAt(data.passwordUpdatedAt || null);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const headers: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      await fetch('/api/admin/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
    } catch {
      // Ignore network error during logout
    }
    setAuthToken(null);
    setAuthenticated(false);
  }, [authToken]);

  const adminFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      headers.set('X-Requested-With', 'XMLHttpRequest');
      if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
      }
      const res = await fetch(url, {
        ...init,
        credentials: 'include',
        headers,
      });
      if (res.status === 401) {
        setAuthToken(null);
        setAuthenticated(false);
      }
      return res;
    },
    [authToken]
  );

  const setTokenDirectly = useCallback((token: string, updatedAt?: string) => {
    setAuthToken(token);
    if (updatedAt) setPasswordUpdatedAt(updatedAt);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        checking,
        authenticated,
        envOverrideActive,
        passwordUpdatedAt,
        login,
        logout,
        adminFetch,
        refreshSession,
        setTokenDirectly,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
