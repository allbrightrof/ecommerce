"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  Loader2,
  Lock,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatKoboToNaira, formatNaira } from "@/lib/utils";
import {
  createOrderApi,
  initializePaymentApi,
  getOrderByIdApi,
  addToCartApi,
  ApiError,
} from "@/lib/api";
import type { Order } from "@/types/order";
import type { CartItem } from "@/types/cart";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const retryOrderId = searchParams.get("orderId");

  const {
    cartId,
    items,
    totalAmount,
    isLoading: cartLoading,
    resetCartSession,
  } = useCart();
  const { isAuthenticated, isLoading: authLoading, token } = useAuth();

  const [step, setStep] = useState<"summary" | "processing" | "error">(
    "summary"
  );
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [retryOrder, setRetryOrder] = useState<Order | null>(null);
  const [retryOrderLoading, setRetryOrderLoading] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  const submittingRef = useRef(false);
  const activeOrderId = retryOrderId || createdOrderId;

  // Reset processing state if user navigates back from Paystack via browser bfcache
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        submittingRef.current = false;
        setStep("summary");
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      const redirect = retryOrderId
        ? `/checkout?orderId=${retryOrderId}`
        : "/checkout";
      router.replace(`/login?redirect=${encodeURIComponent(redirect)}`);
    }
  }, [authLoading, isAuthenticated, router, retryOrderId]);

  useEffect(() => {
    if (!retryOrderId || !token) return;

    getOrderByIdApi(retryOrderId, token)
      .then((res) => {
        setRetryOrder(res.order);
      })
      .catch(() => {
        setErrorMsg(
          "Order not found or you don't have permission to access it."
        );
        setStep("error");
      })
      .finally(() => {
        setRetryOrderLoading(false);
      });

    Promise.resolve().then(() => setRetryOrderLoading(true));
  }, [retryOrderId, token]);

  useEffect(() => {
    if (authLoading || cartLoading) return;
    if (step !== "summary") return;
    if (activeOrderId) return;
    if (items.length === 0) {
      router.replace("/cart");
    }
  }, [authLoading, cartLoading, step, items, activeOrderId, router]);

  if (!authLoading && !isAuthenticated) return null;

  const isAlreadyPaid = retryOrder?.paymentStatus === "paid";
  const isCancelledOrder = retryOrder?.status === "cancelled";

  async function handleProceedToPayment() {
    if (submittingRef.current) return;
    submittingRef.current = true;

    if (!token) {
      setErrorMsg("You must be logged in to place an order.");
      setStep("error");
      submittingRef.current = false;
      return;
    }

    setStep("processing");
    setErrorMsg("");

    try {
      let orderId: string;

      if (activeOrderId) {
        orderId = activeOrderId;
      } else {
        const itemSnapshot = items
          .map((item) => ({
            productId: String(item.product._id || item.product.id || ""),
            quantity: item.quantity,
          }))
          .filter((entry) => entry.productId && entry.quantity > 0);

        try {
          const orderRes = await createOrderApi(cartId, token);
          orderId = orderRes.order._id;
        } catch (orderErr: unknown) {
          // If the local cartId belonged to an earlier user session on this browser,
          // migrate the current bag items to a fresh cartId and retry once.
          if (
            orderErr instanceof ApiError &&
            orderErr.status === 403 &&
            itemSnapshot.length > 0
          ) {
            const freshCartId = resetCartSession();
            for (const entry of itemSnapshot) {
              await addToCartApi(freshCartId, entry.productId, entry.quantity);
            }
            const retryRes = await createOrderApi(freshCartId, token);
            orderId = retryRes.order._id;
          } else {
            throw orderErr;
          }
        }

        // Preserve created order ID before rotating cart so payment-init retries never duplicate orders
        setCreatedOrderId(orderId);
        router.replace(`/checkout?orderId=${encodeURIComponent(orderId)}`);
        resetCartSession();
      }

      const paymentRes = await initializePaymentApi(orderId, token);
      window.location.href = paymentRes.authorizationUrl;
    } catch (err: unknown) {
      submittingRef.current = false;
      if (err instanceof ApiError) {
        const errData =
          err.data && typeof err.data === "object"
            ? (err.data as { alreadyPaid?: boolean; orderId?: string })
            : null;
        if (err.status === 409 && errData?.alreadyPaid && errData.orderId) {
          router.replace(`/account/orders/${errData.orderId}`);
          return;
        }
        setErrorMsg(err.message);
      } else if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg("An unexpected error occurred. Please try again.");
      }
      setStep("error");
    }
  }

  if (authLoading || (cartLoading && !retryOrderId)) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <Loader2 className="mx-auto mb-4 h-7 w-7 animate-spin text-accent" strokeWidth={1.75} />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Loading your bag…
        </p>
      </div>
    );
  }

  if (retryOrderLoading) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <Loader2 className="mx-auto mb-4 h-7 w-7 animate-spin text-accent" strokeWidth={1.75} />
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Loading order…
        </p>
      </div>
    );
  }

  if (step === "processing") {
    return (
      <div className="mx-auto max-w-2xl px-6 py-28 text-center animate-fade-in">
        <Loader2 className="mx-auto mb-5 h-9 w-9 animate-spin text-accent" strokeWidth={1.75} />
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground">
          {retryOrderId ? "Initializing Paystack Checkout…" : "Creating Your Order…"}
        </p>
        <p className="mt-2 text-xs text-muted">
          Please do not close or refresh this page.
        </p>
      </div>
    );
  }

  if (step === "error") {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 animate-fade-up">
        <div className="border border-border bg-white p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-amber-200 bg-amber-50 text-amber-700">
            <AlertTriangle className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-2xl font-medium text-foreground">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-muted">{errorMsg}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={retryOrderId ? `/account/orders/${retryOrderId}` : "/cart"}
              className="border border-border bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:border-foreground"
            >
              {retryOrderId ? "View Order" : "Back to Bag"}
            </Link>
            <button
              onClick={() => {
                setStep("summary");
                submittingRef.current = false;
              }}
              className="bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isRetryFlow = !!retryOrderId;
  const displayTotal =
    isRetryFlow && retryOrder ? retryOrder.totalAmount : totalAmount;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Breadcrumb */}
      <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-muted">
        {isRetryFlow ? (
          <>
            <Link href="/account/orders" className="hover:text-foreground">
              Orders
            </Link>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            <Link
              href={`/account/orders/${retryOrderId}`}
              className="hover:text-foreground"
            >
              Order
            </Link>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="font-medium text-foreground">Complete Payment</span>
          </>
        ) : (
          <>
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            <Link href="/cart" className="hover:text-foreground">
              Bag
            </Link>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="font-medium text-foreground">Checkout</span>
          </>
        )}
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
        {/* Left: Order items */}
        <div className="animate-fade-up lg:col-span-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            Final Review
          </p>
          <h1 className="font-display mb-6 text-3xl font-medium tracking-tight text-foreground">
            {isRetryFlow ? "Complete Your Payment" : "Order Summary"}
          </h1>

          {isRetryFlow && retryOrder && !isAlreadyPaid && !isCancelledOrder && (
            <div className="mb-5 border border-accent/40 bg-[#FFF8F0] px-4 py-3.5 text-sm text-foreground">
              <strong>Resuming unpaid order</strong> — Your items are reserved.
              Complete payment to confirm your order.
            </div>
          )}

          {isAlreadyPaid && (
            <div className="mb-5 border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900">
              <strong>This order has already been paid.</strong>{" "}
              <Link
                href={`/account/orders/${retryOrderId}`}
                className="font-semibold underline"
              >
                View Order Receipt
              </Link>
            </div>
          )}

          {isCancelledOrder && (
            <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-900">
              <strong>This order has been cancelled</strong> and cannot be paid.
            </div>
          )}

          <div className="divide-y divide-border border border-border bg-white">
            {isRetryFlow &&
              retryOrder &&
              retryOrder.items.map((item, idx) => (
                <div
                  key={item._id ?? idx}
                  className="flex items-center justify-between px-5 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <div className="ml-4 text-sm font-semibold text-foreground">
                    {formatKoboToNaira(item.subtotal)}
                  </div>
                </div>
              ))}

            {!isRetryFlow &&
              items.map((item: CartItem, idx) => (
                <div
                  key={String(item.product._id ?? item.product.id ?? idx)}
                  className="flex items-center justify-between px-5 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.product.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Qty: {item.quantity} &times; {formatNaira(item.product.price)}
                    </p>
                  </div>
                  <div className="ml-4 text-sm font-semibold text-foreground">
                    {formatKoboToNaira(item.subtotal)}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Right: Payment summary */}
        <div
          className="animate-fade-up lg:col-span-2"
          style={{ animationDelay: "90ms" }}
        >
          <div className="sticky top-28 border border-border bg-white p-6 sm:p-8">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
              Payment Details
            </h2>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium text-foreground">
                  {formatKoboToNaira(displayTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Shipping</span>
                <span className="font-medium text-accent">
                  Calculated at shipping
                </span>
              </div>
            </div>

            <div className="my-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm font-semibold text-foreground">
                Total
              </span>
              <span className="text-lg font-bold text-foreground">
                {formatKoboToNaira(displayTotal)}
              </span>
            </div>

            <p className="mb-5 text-center text-xs leading-relaxed text-muted">
              You will be redirected to Paystack&apos;s encrypted checkout to
              complete payment safely.
            </p>

            <button
              onClick={handleProceedToPayment}
              disabled={
                isAlreadyPaid ||
                isCancelledOrder ||
                (isRetryFlow
                  ? (retryOrder?.items.length ?? 0) === 0
                  : items.length === 0)
              }
              className="flex w-full items-center justify-center gap-2 bg-foreground py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{isRetryFlow ? "Pay Now" : "Proceed to Payment"}</span>
            </button>

            <div className="mt-4 text-center">
              <Link
                href={isRetryFlow ? `/account/orders/${retryOrderId}` : "/cart"}
                className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{isRetryFlow ? "Back to Order" : "Back to Bag"}</span>
              </Link>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 border-t border-border pt-5 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.75} />
              <span>Secured by Paystack</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-6 py-24 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            Loading checkout…
          </p>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
