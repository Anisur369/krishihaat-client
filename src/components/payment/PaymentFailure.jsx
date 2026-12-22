"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck, XCircle } from "lucide-react";
import Swal from "sweetalert2";
import { API_BASE } from "@/lib/api";
import { getAccessToken } from "@/lib/client-auth";

const COPY = {
  fail: {
    badge: "Payment failed",
    title: "Your payment could not be completed",
    description:
      "The payment was not successful. Nothing was charged to your account.",
  },
  cancel: {
    badge: "Payment cancelled",
    title: "You cancelled the payment",
    description:
      "The payment was cancelled before it completed. Nothing was charged to your account.",
  },
};

export default function PaymentFailure({ variant = "fail" }) {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || "";
  const reason = searchParams.get("reason") || "";
  const copy = COPY[variant] || COPY.fail;

  const [batchId, setBatchId] = useState("");

  useEffect(() => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "error",
      title:
        variant === "cancel"
          ? "Payment cancelled — nothing was charged"
          : "Payment failed — nothing was charged",
      showConfirmButton: false,
      timer: 2800,
      timerProgressBar: true,
    });
  }, [variant]);

  useEffect(() => {
    if (!tranId) return;
    let active = true;

    async function loadOrder() {
      const token = await getAccessToken();
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE}/api/orders/my`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        const match = (data?.orders || []).find((o) => o.tranId === tranId);
        if (active && match?.batchId) setBatchId(String(match.batchId));
      } catch {
        // Fall back to the batches listing link.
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
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <XCircle className="h-8 w-8" />
          </div>

          <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
            {copy.badge}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
            {copy.description}
          </p>

          <p className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900">
            <ShieldCheck className="h-4 w-4" />
            Nothing was charged.
          </p>

          {reason === "order_not_found" && (
            <p className="mx-auto mt-3 max-w-md text-xs text-stone-500">
              We could not find the matching order for this payment.
            </p>
          )}

          {tranId && (
            <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-left text-sm">
              <span className="text-stone-600">Transaction ID</span>
              <span className="break-all text-right font-mono text-xs font-semibold text-stone-900">
                {tranId}
              </span>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={batchId ? `/batches/${batchId}` : "/batches"}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <ArrowLeft className="h-4 w-4" />
              {batchId ? "Back to Batch" : "Back to Batches"}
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
