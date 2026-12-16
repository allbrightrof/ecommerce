"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import type { User, LoginCredentials, SignupCredentials, AuthResponse } from "@/types/auth";
import {
  loginUserApi,
  signupUserApi,
  setAuthToken,
  clearAuthToken,
  isJwtExpired,
} from "@/lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (credentials: SignupCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "customer_user";

function readStoredAuth(): { token: string | null; user: User | null } {
  if (typeof window === "undefined") {
    return { token: null, user: null };
  }
  try {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (storedToken && storedUser) {
      if (isJwtExpired(storedToken)) {
        clearAuthToken();
        localStorage.removeItem(USER_STORAGE_KEY);
        return { token: null, user: null };
      }
      return { token: storedToken, user: JSON.parse(storedUser) };
    }
  } catch (err) {
    console.error("Error reading stored customer auth:", err);
  }
  return { token: null, user: null };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Always start identical on SSR and initial client render to avoid hydration mismatch
  const [authState, setAuthState] = useState<{
    token: string | null;
    user: User | null;
  }>({ token: null, user: null });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    Promise.resolve().then(() => {
      const stored = readStoredAuth();
      setAuthState(stored);
      setIsLoading(false);
    });
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const res: AuthResponse = await loginUserApi(credentials);
    setAuthToken(res.token);

    let displayName = res.name;
    if (!displayName && typeof window !== "undefined") {
      try {
        const prev = localStorage.getItem(USER_STORAGE_KEY);
        if (prev) {
          const parsed = JSON.parse(prev);
          if (parsed.id === res.id && parsed.name) {
            displayName = parsed.name;
          }
        }
      } catch {}
    }

    const userData: User = {
      id: res.id,
      email: res.email,
      name: displayName || res.email.split("@")[0],
      role: "customer",
    };

    if (typeof window !== "undefined") {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    }

    setAuthState({ token: res.token, user: userData });
    setIsLoading(false);
  }, []);

  const signup = useCallback(async (credentials: SignupCredentials) => {
    const res: AuthResponse = await signupUserApi(credentials);
    setAuthToken(res.token);

    const userData: User = {
      id: res.id,
      email: res.email,
      name: res.name || credentials.name,
      role: "customer",
    };

    if (typeof window !== "undefined") {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    }

    setAuthState({ token: res.token, user: userData });
    setIsLoading(false);
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    if (typeof window !== "undefined") {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem("cart_id");
      window.dispatchEvent(new Event("cart:reset"));
    }
    setAuthState({ token: null, user: null });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        isAuthenticated: !!authState.token && !!authState.user,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
