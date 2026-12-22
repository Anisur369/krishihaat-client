"use client";

import Link from "next/link";
import { CreditCard, RefreshCw } from "lucide-react";
import useDashboardData from "@/hooks/useDashboardData";
import {
  formatBdt,
  formatDateTime,
  humanizeStatus,
  TRANSACTION_STATUS_STYLES,
} from "@/lib/dashboard";

export default function UserPaymentsPage() {
  const { data, loading, error, refresh } = useDashboardData("/api/payments/my");
  const payments = Array.isArray(data?.payments) ? data.payments : [];

  const totalValid = payments
    .filter((payment) => payment.status === "VALID")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Every SSLCommerz transaction linked to your pre-orders.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Total transactions
          </p>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            {payments.length}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Total paid (VALID)
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-800">
            {formatBdt(totalValid)}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={refresh}
            className="cursor-pointer rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Try again
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <CreditCard className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">
            No payments recorded
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            Once you complete a pre-order payment, its transaction record will
            show up here.
          </p>
          <Link
            href="/batches"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Browse Harvests
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Batch / Crop</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payments.map((payment) => {
                  const statusKey = String(payment.status || "").toUpperCase();
                  return (
                    <tr key={payment._id} className="hover:bg-stone-50/60">
                      <td className="px-4 py-3 font-semibold text-stone-900">
                        {payment.cropName || "Harvest batch"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-900">
                        {formatBdt(payment.amount)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-stone-600">
                        {payment.tranId || "—"}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {payment.cardType || "Unknown"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                            TRANSACTION_STATUS_STYLES[statusKey] ||
                            "border-stone-200 bg-stone-100 text-stone-700"
                          }`}
                        >
                          {statusKey || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {formatDateTime(payment.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
