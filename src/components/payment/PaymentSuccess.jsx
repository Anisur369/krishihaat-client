"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
  Receipt,
  ShoppingBag,
} from "lucide-react";
import { API_BASE } from "@/lib/api";
import { getAccessToken } from "@/lib/client-auth";
import Swal from "sweetalert2";

function formatBdt(value) {
  return `BDT ${Number(value || 0).toLocaleString("en-US")}`;
}

export default function PaymentSuccess() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const refundPending = searchParams.get("refundPending") === "1";

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(tranId));

  useEffect(() => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: refundPending ? "warning" : "success",
      title: refundPending
        ? "Payment received — refund pending"
        : "Payment successful",
      showConfirmButton: false,
      timer: 2800,
      timerProgressBar: true,
    });
  }, [refundPending]);

  useEffect(() => {
    if (!tranId) return;
    let active = true;

    async function loadOrder() {
      const token = await getAccessToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/api/orders/my`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok) throw new Error("failed");
        const data = await res.json();
        const match = (data?.orders || []).find((o) => o.tranId === tranId);
        if (active) setOrder(match || null);
      } catch {
        if (active) setOrder(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrder();
    return () => {
      active = false;
    };
  }, [tranId]);

  return (
    <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
              refundPending
                ? "bg-amber-50 text-amber-600"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {refundPending ? (
              <AlertTriangle className="h-8 w-8" />
            ) : (
              <CheckCircle2 className="h-8 w-8" />
            )}
          </div>

          <div
            className={`mt-6 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              refundPending
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {refundPending ? "Sold out · Refund pending" : "Payment confirmed"}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            {refundPending
              ? "Your payment was received, but stock ran out"
              : "Payment successful"}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
            {refundPending
              ? "The batch sold out before your order could be confirmed. Your payment will be refunded."
              : "Your pre-order is confirmed. The farmer cooperative will prepare your harvest."}
          </p>

          {refundPending && (
            <p className="mx-auto mt-4 max-w-md rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
              Sold out, refund pending — no action is needed from you.
            </p>
          )}

          <div className="mt-8 rounded-2xl border border-stone-200 bg-stone-50 p-5 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Order details
            </p>

            {loading ? (
              <div className="mt-4 flex items-center gap-2 text-sm text-stone-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading order details...
              </div>
            ) : order ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <Package className="h-4 w-4 text-emerald-700" />
                    Batch
                  </dt>
                  <dd className="text-right font-semibold text-stone-900">
                    {order.batchTitle || order.cropName || "Harvest batch"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-stone-600">Quantity</dt>
                  <dd className="font-semibold text-stone-900">
                    {Number(order.quantityKg || 0).toLocaleString("en-US")} kg
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <Receipt className="h-4 w-4 text-emerald-700" />
                    Amount
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {formatBdt(order.totalAmount)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <MapPin className="h-4 w-4 text-emerald-700" />
                    Deliver to
                  </dt>
                  <dd className="text-right font-semibold text-stone-900">
                    {order.deliveryDistrict || "Bangladesh"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm text-stone-600">
                Sign in to view the full order details for this payment.
              </p>
            )}

            <div className="mt-4 flex items-start justify-between gap-3 border-t border-stone-200 pt-3 text-sm">
              <span className="text-stone-600">Transaction ID</span>
              <span className="break-all text-right font-mono text-xs font-semibold text-stone-900">
                {tranId || "Unavailable"}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard/user/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <ShoppingBag className="h-4 w-4" />
              My Orders
            </Link>
            <Link
              href="/batches"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              Browse Harvests
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
