"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Truck,
  Wallet,
} from "lucide-react";
import BatchImage from "@/components/shared/BatchImage";
import { useSession } from "@/lib/auth-client";
import { API_BASE } from "@/lib/api";
import { getAccessToken } from "@/lib/client-auth";
import {
  formatBdt,
  formatDate,
  formatNumber,
  humanizeStatus,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from "@/lib/dashboard";

function StatusPill({ label, className }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        className || "border-stone-200 bg-stone-100 text-stone-700"
      }`}
    >
      {label}
    </span>
  );
}

function CenteredCard({ children }) {
  return (
    <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-10">
          {children}
        </div>
      </div>
    </main>
  );
}

export default function PaymentCheckout() {
  const params = useParams();
  const orderId = params?.orderId ? String(params.orderId) : "";
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending: sessionPending } = useSession();
  const user = session?.user || null;
  const isSignedIn = Boolean(user);

  const [order, setOrder] = useState(null);
  const [gatewayConfigured, setGatewayConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [paying, setPaying] = useState(false);
  const [demoPaying, setDemoPaying] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (sessionPending || isSignedIn) return;
    router.replace(
      `/login?callbackUrl=${encodeURIComponent(pathname || `/payment/${orderId}`)}`
    );
  }, [sessionPending, isSignedIn, pathname, orderId, router]);

  useEffect(() => {
    if (sessionPending || !isSignedIn || !orderId) return;
    let active = true;

    async function loadOrder() {
      setLoading(true);
      setError("");
      try {
        const token = await getAccessToken();
        if (!token) {
          throw new Error("Your session has expired. Please sign in again.");
        }
        const res = await fetch(
          `${API_BASE}/api/orders/${encodeURIComponent(orderId)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        );
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(payload?.message || "Could not load this order.");
        }
        if (!active) return;
        setOrder(payload.order || null);
        setGatewayConfigured(Boolean(payload.gatewayConfigured));
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Could not load this order.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrder();
    return () => {
      active = false;
    };
  }, [sessionPending, isSignedIn, orderId, reloadKey]);

  const notifyError = (message) => {
    setActionError(message);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "error",
      title: message,
      showConfirmButton: false,
      timer: 3500,
      timerProgressBar: true,
    });
  };

  const handleSslPay = async () => {
    if (!order?._id || paying || demoPaying) return;
    setActionError("");
    setPaying(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }
      const res = await fetch(
        `${API_BASE}/api/orders/${encodeURIComponent(order._id)}/pay`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (payload?.code === "gateway_not_configured") {
          setGatewayConfigured(false);
        }
        throw new Error(payload?.message || "Could not start payment.");
      }
      if (!payload?.GatewayPageURL) {
        throw new Error("Payment gateway did not return a redirect URL.");
      }

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Redirecting to SSLCommerz...",
        showConfirmButton: false,
        timer: 1200,
        timerProgressBar: true,
      });

      window.location.assign(payload.GatewayPageURL);
    } catch (err) {
      notifyError(err?.message || "Could not start payment.");
      setPaying(false);
    }
  };

  const handleDemoPay = async () => {
    if (!order?._id || paying || demoPaying) return;
    setActionError("");
    setDemoPaying(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }
      const res = await fetch(
        `${API_BASE}/api/orders/${encodeURIComponent(order._id)}/demo-pay`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.message || "Could not complete the payment.");
      }

      const tranId = payload.tranId || order.tranId || "";
      const refundPending = Boolean(payload.refundPending);

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: refundPending ? "warning" : "success",
        title: refundPending
          ? "Payment received — refund pending"
          : "Demo payment successful", //"Demo payment successful"
        showConfirmButton: false,
        timer: 1400,
        timerProgressBar: true,
      });

      const query = new URLSearchParams({ tranId });
      if (refundPending) query.set("refundPending", "1");
      router.push(`/payment/success?${query.toString()}`);
    } catch (err) {
      notifyError(err?.message || "Could not complete the payment.");
      setDemoPaying(false);
    }
  };

  if (sessionPending || loading) {
    return (
      <CenteredCard>
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-700" />
        <h1 className="mt-4 text-xl font-bold text-stone-900">
          Loading your order...
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Fetching order details and payment options.
        </p>
      </CenteredCard>
    );
  }

  if (!user) {
    return (
      <CenteredCard>
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-700" />
        <h1 className="mt-4 text-xl font-bold text-stone-900">
          Redirecting to sign in...
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Please sign in to continue with your payment.
        </p>
      </CenteredCard>
    );
  }

  if (error && !order) {
    return (
      <CenteredCard>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Could not load this order
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">{error}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Try Again
          </button>
          <Link
            href="/batches"
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse Batches
          </Link>
        </div>
      </CenteredCard>
    );
  }

  if (!order) {
    return (
      <CenteredCard>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
          <Receipt className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Order not found
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
          We could not find this order. It may have been removed or belongs to
          another account.
        </p>
        <Link
          href="/batches"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse Batches
        </Link>
      </CenteredCard>
    );
  }

  const statusKey = String(order.status || "pending").toLowerCase();
  const paymentKey = String(order.paymentStatus || "unpaid").toLowerCase();
  const isPaid = paymentKey === "paid";
  const refundPending = paymentKey === "refund_pending";
  const busy = paying || demoPaying;

  return (
    <main className="min-h-[75vh] bg-stone-50 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href={
            order.batchId ? `/batches/${order.batchId}` : "/batches"
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to batch
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure Checkout
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Complete your payment
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              Your order has been saved. Review the details and complete payment
              to confirm it.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              1. Order confirmed
            </span>
            <span className="h-px w-4 bg-stone-300" />
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 ${
                isPaid
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {isPaid ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <CreditCard className="h-3.5 w-3.5" />
              )}
              2. Payment
            </span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Order summary */}
          <section className="space-y-6 lg:col-span-3">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-stone-200 bg-emerald-50 text-emerald-700">
                  {order.image ? (
                    <BatchImage
                      src={order.image}
                      alt={order.batchTitle || order.cropName || "Harvest batch"}
                      category={order.category}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Sprout className="h-6 w-6" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Harvest batch
                  </p>
                  <h2 className="mt-1 text-xl font-bold tracking-tight text-stone-900">
                    {order.batchTitle || order.cropName || "Harvest batch"}
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    {order.farmName || "Verified Farm"}
                    {order.cropName ? ` · ${order.cropName}` : ""}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <StatusPill
                  label={humanizeStatus(statusKey)}
                  className={ORDER_STATUS_STYLES[statusKey]}
                />
                <StatusPill
                  label={
                    PAYMENT_STATUS_LABELS[paymentKey] || humanizeStatus(paymentKey)
                  }
                  className={PAYMENT_STATUS_STYLES[paymentKey]}
                />
              </div>

              <dl className="mt-6 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <Package className="h-4 w-4 text-emerald-700" />
                    Quantity
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {formatNumber(order.quantityKg)} kg
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <Receipt className="h-4 w-4 text-emerald-700" />
                    Price per kg
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {formatBdt(order.pricePerKg)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <Truck className="h-4 w-4 text-emerald-700" />
                    Delivery charge
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {formatBdt(order.deliveryCharge)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                  <dt className="text-stone-600">Harvest date</dt>
                  <dd className="font-semibold text-stone-900">
                    {formatDate(order.harvestDate)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  Delivery details
                </p>
                <div className="mt-2 space-y-1 text-sm text-stone-700">
                  <p className="font-semibold text-stone-900">
                    {order.buyerName || user.name || "Customer"}
                  </p>
                  <p>
                    {order.buyerPhone || "—"}
                    {order.buyerEmail ? ` · ${order.buyerEmail}` : ""}
                  </p>
                  <p>
                    {order.deliveryAddress || "—"}
                    {order.deliveryDistrict
                      ? `, ${order.deliveryDistrict}`
                      : ""}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Payment panel */}
          <aside className="lg:col-span-2">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Total payable
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900">
                {formatBdt(order.totalAmount)}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                {formatNumber(order.quantityKg)} kg ×{" "}
                {formatBdt(order.pricePerKg)} +{" "}
                {formatBdt(order.deliveryCharge)} delivery
              </p>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-100 pt-4 text-xs">
                <span className="text-stone-500">Transaction ID</span>
                <span className="break-all text-right font-mono font-semibold text-stone-800">
                  {order.tranId || "—"}
                </span>
              </div>

              {isPaid ? (
                <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                    <div>
                      <p className="text-sm font-bold text-emerald-900">
                        Payment completed
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                        This order is paid and confirmed. The farmer
                        cooperative will prepare your harvest.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/dashboard/user/orders"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    View My Orders
                  </Link>
                </div>
              ) : refundPending ? (
                <div className="mt-6 space-y-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <div>
                      <p className="text-sm font-bold text-amber-900">
                        Refund pending
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-amber-800">
                        The batch sold out before this order could be confirmed.
                        Your payment will be refunded and no action is needed.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/dashboard/user/orders"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-50"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    View My Orders
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {actionError && (
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {actionError}
                    </p>
                  )}

                  {gatewayConfigured ? (
                    <>
                      <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs leading-relaxed text-emerald-900">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        <span>
                          You will be redirected to the secure SSLCommerz
                          checkout to pay with card, bKash, Nagad or bank.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleSslPay}
                        disabled={busy}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {paying ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Redirecting to payment...
                          </>
                        ) : (
                          <>
                            <CreditCard className="h-4 w-4" />
                            Pay {formatBdt(order.totalAmount)} with SSLCommerz
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                        <span>
                          Online payment gateway (SSLCommerz) is not configured
                          on this server. You can complete a demo payment to
                          confirm this order locally. No real charge is made.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleDemoPay}
                        disabled={busy}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {demoPaying ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Processing payment...
                            {/* Processing paid payment... */}
                          </>
                        ) : (
                          <>
                            <Wallet className="h-4 w-4" />
                            {/* Complete Demo Payment */}
                            Complete Demo Payment · {formatBdt(order.totalAmount)}
                          </>
                        )}
                      </button>
                    </>
                  )}

                  <p className="text-center text-xs leading-relaxed text-stone-500">
                    Your order stays pending until payment succeeds. You can
                    also pay later from My Orders.
                  </p>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-2 border-t border-stone-100 pt-5">
                <Link
                  href="/dashboard/user/orders"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  My Orders
                </Link>
                <Link
                  href={
                    order.batchId ? `/batches/${order.batchId}` : "/batches"
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-stone-500 transition hover:text-emerald-800"
                >
                  Back to batch
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
