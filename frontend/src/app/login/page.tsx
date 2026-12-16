"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/account";

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await login({ email: email.trim(), password });
      router.push(redirectPath);
    } catch (err: unknown) {
      console.error("Login failed:", err);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Invalid email or password. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-up mx-auto grid w-full max-w-5xl overflow-hidden border border-border bg-white shadow-[0_24px_60px_rgba(32,32,32,0.06)] lg:grid-cols-12">
      {/* Left Visual Editorial Panel */}
      <div className="relative hidden min-h-[540px] flex-col justify-between overflow-hidden bg-[#E8E1D6] p-10 text-white lg:col-span-5 lg:flex">
        <div
          className="animate-ken-burns absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=85')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/25" />

        <div className="relative z-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5C8A3]">
            EVERYDAY.
          </p>
        </div>

        <div className="relative z-10">
          <h2 className="font-display text-3xl font-medium leading-tight">
            Curated style,
            <span className="block italic text-[#E5C8A3]">
              effortless returns.
            </span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-white/80">
            Track live orders, access saved items in your bag, and check out in
            seconds.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="p-8 sm:p-12 lg:col-span-7 lg:p-14">
        <div className="mb-8">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            Welcome Back
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Sign In to Your Account
          </h1>
          <p className="mt-2 text-sm text-muted">
            Access your orders, bag items, and customer profile.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-border bg-background/40 px-4 py-3.5 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border border-border bg-background/40 px-4 py-3.5 pr-12 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted transition hover:text-foreground cursor-pointer"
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
            disabled={isSubmitting}
            className="group flex w-full items-center justify-center gap-2 bg-foreground py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-accent disabled:opacity-50 cursor-pointer"
          >
            <span>{isSubmitting ? "Signing In…" : "Sign In"}</span>
            {!isSubmitting && (
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            )}
          </button>
        </form>

        <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            New to EVERYDAY?{" "}
            <Link
              href={`/register${
                redirectPath !== "/account"
                  ? `?redirect=${encodeURIComponent(redirectPath)}`
                  : ""
              }`}
              className="font-semibold text-foreground underline underline-offset-4 transition hover:text-accent"
            >
              Create an Account
            </Link>
          </p>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
            JWT Secured
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-[78vh] w-full max-w-7xl items-center justify-center px-6 py-14">
      <Suspense
        fallback={
          <div className="mx-auto h-[500px] w-full max-w-5xl animate-pulse border border-border bg-white" />
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
