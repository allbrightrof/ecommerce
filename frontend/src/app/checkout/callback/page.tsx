"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Loader2,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { verifyPaymentApi, ApiError } from "@/lib/api";

type VerifyState = "verifying" | "success" | "failed" | "unauthenticated";

function CallbackContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") || searchParams.get("trxref");

  const { isAuthenticated, isLoading: authLoading, token } = useAuth();
  const { refreshCart } = useCart();

  const [state, setState] = useState<VerifyState>("verifying");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [orderId, setOrderId] = useState<string>("");
  const verifiedRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !token) {
      Promise.resolve().then(() => setState("unauthenticated"));
      return;
    }

    if (!reference) {
      Promise.resolve().then(() => {
        setErrorMsg("No payment reference found in the URL.");
        setState("failed");
      });
      return;
    }

    if (verifiedRef.current) return;
    verifiedRef.current = true;

    verifyPaymentApi(reference, token)
      .then((res) => {
        setOrderId(String(res.orderId));
        setState("success");
        refreshCart().catch(() => {});
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError) {
          setErrorMsg(err.message);
        } else if (err instanceof Error) {
          setErrorMsg(err.message);
        } else {
          setErrorMsg("Payment verification failed. Please contact support.");
        }
        setState("failed");
      });
  }, [authLoading, isAuthenticated, token, reference, refreshCart]);

  if (state === "unauthenticated") {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center animate-fade-up">
        <div className="border border-border bg-white p-8">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-border bg-background text-accent">
            <Lock className="h-6 w-6" strokeWidth={1.65} />
          </div>
          <h1 className="font-display text-2xl font-medium text-foreground">
            Session Expired
          </h1>
          <p className="mt-2 text-sm text-muted">
            Your session has expired. Please sign in to check your order status.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block bg-foreground px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (state === "verifying") {
    return (
      <div className="mx-auto max-w-lg px-6 py-28 text-center animate-fade-in">
        <Loader2 className="mx-auto mb-5 h-9 w-9 animate-spin text-accent" strokeWidth={1.75} />
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground">
          Verifying your payment…
        </p>
        <p className="mt-2 text-xs text-muted">
          Please do not close or refresh this page.
        </p>
      </div>
    );
  }

  if (state === "success") {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 animate-fade-up">
        <div className="border border-border bg-white p-8 text-center sm:p-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" strokeWidth={1.75} />
          </div>

          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            Order Confirmed
          </p>
          <h1 className="font-display text-3xl font-medium text-foreground">
            Thank You For Your Order
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Your payment has been verified and your order is confirmed.
            We&apos;ll prepare it for dispatch shortly.
          </p>

          {reference && (
            <div className="mt-6 border border-border bg-background px-4 py-3 text-left font-mono text-xs text-muted">
              <span className="mb-1 block font-sans text-[10px] font-semibold uppercase tracking-[0.18em]">
                Payment Reference
              </span>
              {reference}
            </div>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {orderId && (
              <Link
                href={`/account/orders/${orderId}`}
                className="inline-flex items-center justify-center gap-2 bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent"
              >
                <span>View Order</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            )}
            <Link
              href="/account/orders"
              className="border border-border bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition hover:border-foreground"
            >
              All Orders
            </Link>
            <Link
              href="/shop"
              className="border border-border bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition hover:border-foreground"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-16 animate-fade-up">
      <div className="border border-border bg-white p-8 text-center sm:p-10">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <XCircle className="h-8 w-8" strokeWidth={1.75} />
        </div>

        <h1 className="font-display text-3xl font-medium text-foreground">
          Payment Not Verified
        </h1>
        <p className="mt-2 text-sm text-muted">
          {errorMsg || "We could not verify your payment at this time."}
        </p>
        <p className="mt-2 text-xs text-muted">
          If funds were debited from your account, please contact support with
          the reference below.
        </p>

        {reference && (
          <div className="mt-6 border border-border bg-background px-4 py-3 text-left font-mono text-xs text-muted">
            <span className="mb-1 block font-sans text-[10px] font-semibold uppercase tracking-[0.18em]">
              Payment Reference
            </span>
            {reference}
          </div>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/account/orders"
            className="border border-border bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition hover:border-foreground"
          >
            My Orders
          </Link>
          <Link
            href="/shop"
            className="bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-6 py-24 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-accent" strokeWidth={1.75} />
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
