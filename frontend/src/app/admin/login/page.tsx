"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Shield, ArrowRight } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { ApiError } from "@/lib/api";

export default function AdminLoginPage() {
  const { adminLogin, isAdmin, isLoading: isHydrating } = useAdmin();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isHydrating && isAdmin) {
      router.replace("/admin");
    }
  }, [isHydrating, isAdmin, router]);

  if (!isHydrating && isAdmin) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    adminLogin(email.trim(), password)
      .then(() => {
        router.replace("/admin");
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError) {
          setError(err.message);
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Login failed. Please check your credentials.");
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="animate-fade-up w-full max-w-md border border-border bg-white p-8 shadow-[0_24px_60px_rgba(32,32,32,0.06)] sm:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center border border-border bg-background text-accent">
            <Shield className="h-5 w-5" strokeWidth={1.65} />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[0.06em] text-foreground">
            EVERYDAY<span className="text-accent">.</span>
          </h1>
          <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            Admin Console Access
          </p>
        </div>

        {error && (
          <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Admin Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full border border-border bg-background/40 px-4 py-3 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
              placeholder="admin@store.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full border border-border bg-background/40 px-4 py-3 pr-11 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-3.5 flex items-center text-muted hover:text-foreground cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="group mt-2 flex w-full items-center justify-center gap-2 bg-foreground py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-accent disabled:opacity-50 cursor-pointer"
          >
            <span>{isLoading ? "Signing in…" : "Sign In"}</span>
            {!isLoading && (
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
