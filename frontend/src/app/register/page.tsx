"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Check, Circle, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/account";

  const { signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isNameLengthValid = name.trim().length >= 2 && name.trim().length <= 10;
  const isPasswordLong = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const isPasswordStrong =
    isPasswordLong && hasUpperCase && hasLowerCase && hasNumber && hasSymbol;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    if (!trimmedName || !email.trim() || !password) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 10) {
      setErrorMessage("Your name must be between 2 and 10 characters long.");
      return;
    }

    if (!isPasswordStrong) {
      setErrorMessage(
        "Please provide a strong password with at least 8 characters, including uppercase, lowercase, numbers, and symbols."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify and try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      await signup({
        name: trimmedName,
        email: email.trim(),
        password,
      });
      router.push(redirectPath);
    } catch (err: unknown) {
      console.error("Signup failed:", err);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Registration failed. Please check your information and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordRules = [
    { met: isPasswordLong, label: "8+ characters" },
    { met: hasUpperCase, label: "1 uppercase" },
    { met: hasLowerCase, label: "1 lowercase" },
    { met: hasNumber && hasSymbol, label: "Number & symbol" },
  ];

  return (
    <div className="animate-fade-up mx-auto grid w-full max-w-5xl overflow-hidden border border-border bg-white shadow-[0_24px_60px_rgba(32,32,32,0.06)] lg:grid-cols-12">
      {/* Left Visual Editorial Panel */}
      <div className="relative hidden min-h-[600px] flex-col justify-between overflow-hidden bg-[#E8E1D6] p-10 text-white lg:col-span-5 lg:flex">
        <div
          className="animate-ken-burns absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=85')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />

        <div className="relative z-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5C8A3]">
            EVERYDAY.
          </p>
        </div>

        <div className="relative z-10">
          <h2 className="font-display text-3xl font-medium leading-tight">
            Elevate your
            <span className="block italic text-[#E5C8A3]">
              daily essentials.
            </span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-white/80">
            Create an account for seamless Paystack checkouts and complete order
            history tracking.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="p-8 sm:p-12 lg:col-span-7 lg:p-14">
        <div className="mb-8">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            New Member
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Create an Account
          </h1>
          <p className="mt-2 text-sm text-muted">
            Join EVERYDAY for faster checkout and personalized order tracking.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="name"
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
              >
                First Name
              </label>
              <span className="text-[11px] text-muted">2–10 characters</span>
            </div>
            <input
              id="name"
              type="text"
              required
              maxLength={10}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah"
              className="w-full border border-border bg-background/40 px-4 py-3 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
            />
            {name.length > 0 && !isNameLengthValid && (
              <p className="mt-1 text-[11px] text-amber-700">
                Name must be between 2 and 10 characters.
              </p>
            )}
          </div>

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
              className="w-full border border-border bg-background/40 px-4 py-3 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full border border-border bg-background/40 px-4 py-3 pr-12 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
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

            {password.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2 border border-border bg-background p-3 text-[11px] text-muted">
                {passwordRules.map((rule) => (
                  <span
                    key={rule.label}
                    className={`inline-flex items-center gap-1.5 ${
                      rule.met ? "font-medium text-emerald-700" : ""
                    }`}
                  >
                    {rule.met ? (
                      <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                    ) : (
                      <Circle className="h-3 w-3 shrink-0 opacity-60" strokeWidth={2} />
                    )}
                    <span>{rule.label}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              className="w-full border border-border bg-background/40 px-4 py-3 text-sm text-foreground outline-none transition focus:border-foreground focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group mt-2 flex w-full items-center justify-center gap-2 bg-foreground py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-accent disabled:opacity-50 cursor-pointer"
          >
            <span>{isSubmitting ? "Creating Account…" : "Create Account"}</span>
            {!isSubmitting && (
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            )}
          </button>
        </form>

        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted sm:text-left">
          Already have an account?{" "}
          <Link
            href={`/login${
              redirectPath !== "/account"
                ? `?redirect=${encodeURIComponent(redirectPath)}`
                : ""
            }`}
            className="font-semibold text-foreground underline underline-offset-4 transition hover:text-accent"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-[82vh] w-full max-w-7xl items-center justify-center px-6 py-14">
      <Suspense
        fallback={
          <div className="mx-auto h-[560px] w-full max-w-5xl animate-pulse border border-border bg-white" />
        }
      >
        <RegisterForm />
      </Suspense>
    </main>
  );
}
