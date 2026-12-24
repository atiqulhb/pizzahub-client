"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authClient } from "@/lib/auth-client";
import { apiRequest, getStoredToken, setStoredToken } from "@/lib/api";
import type { AuthUser } from "@/types";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshAuth: () => Promise<AuthUser | null>;
  signOut: () => Promise<void>;
  updateLocalUser: (updater: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTokenFromSession = useCallback(async (): Promise<{
    token: string;
    user: AuthUser;
  } | null> => {
    try {
      const data = await apiRequest<{ token: string; user: AuthUser }>(
        "/api/token",
        {
          method: "GET",
          skipAuthHeader: true,
        }
      );
      if (data?.token && data?.user) {
        setStoredToken(data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const refreshAuth = useCallback(async (): Promise<AuthUser | null> => {
    try {
      // 1. Try exchanging active Better Auth cookie session for fresh JWT + user
      const exchanged = await fetchTokenFromSession();
      if (exchanged) {
        return exchanged.user;
      }

      // 2. Fallback: verify existing stored JWT token directly against Express API
      const existingToken = getStoredToken();
      if (existingToken) {
        const verifiedUser = await apiRequest<AuthUser>("/api/token/me", {
          method: "GET",
          token: existingToken,
        });
        if (verifiedUser?.id) {
          setToken(existingToken);
          setUser(verifiedUser);
          return verifiedUser;
        }
      }

      // 3. Neither session nor valid JWT exists
      setStoredToken(null);
      setToken(null);
      setUser(null);
      return null;
    } catch {
      setStoredToken(null);
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchTokenFromSession]);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Proceed clearing local state even if network hiccups
    } finally {
      setStoredToken(null);
      setToken(null);
      setUser(null);
    }
  }, []);

  const updateLocalUser = useCallback((updater: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...updater } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      refreshAuth,
      signOut,
      updateLocalUser,
    }),
    [user, token, loading, refreshAuth, signOut, updateLocalUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
