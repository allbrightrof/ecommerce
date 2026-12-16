"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  adminLoginApi,
  getAdminToken,
  setAdminToken,
  clearAdminToken,
  isJwtExpired,
} from "@/lib/api";

interface AdminUser {
  id: string;
  email: string;
}

interface AdminContextType {
  adminUser: AdminUser | null;
  adminToken: string | null;
  isAdmin: boolean;
  isLoading: boolean;
  adminLogin: (email: string, password: string) => Promise<void>;
  adminLogout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const ADMIN_USER_KEY = "admin_user";

function readStoredAdmin(): { token: string | null; user: AdminUser | null } {
  if (typeof window === "undefined") return { token: null, user: null };
  try {
    const storedToken = getAdminToken();
    const storedUser = localStorage.getItem(ADMIN_USER_KEY);
    if (storedToken && storedUser) {
      if (isJwtExpired(storedToken)) {
        clearAdminToken();
        localStorage.removeItem(ADMIN_USER_KEY);
        return { token: null, user: null };
      }
      return { token: storedToken, user: JSON.parse(storedUser) as AdminUser };
    }
  } catch {
    // ignore parse errors
  }
  return { token: null, user: null };
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  // Always start identical on SSR and initial client render to avoid hydration mismatch
  const [{ token, user: adminUser }, setAdminState] = useState<{
    token: string | null;
    user: AdminUser | null;
  }>({ token: null, user: null });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.resolve().then(() => {
      const stored = readStoredAdmin();
      setAdminState(stored);
      setIsLoading(false);
    });
  }, []);

  const adminLogin = useCallback(async (email: string, password: string) => {
    const res = await adminLoginApi({ email, password });
    const user: AdminUser = { id: String(res.id), email: res.email };
    setAdminToken(res.token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
    setAdminState({ token: res.token, user });
    setIsLoading(false);
  }, []);

  const adminLogout = useCallback(() => {
    clearAdminToken();
    localStorage.removeItem(ADMIN_USER_KEY);
    setAdminState({ token: null, user: null });
  }, []);

  return (
    <AdminContext.Provider
      value={{
        adminUser,
        adminToken: token,
        isAdmin: !!token && !!adminUser,
        isLoading,
        adminLogin,
        adminLogout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
