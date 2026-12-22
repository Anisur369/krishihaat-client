"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Receipt,
  RefreshCw,
  Wallet,
  XCircle,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import { TransactionStatusBadge } from "@/components/dashboard/Badges";
import useDashboardData from "@/hooks/useDashboardData";
import {
  formatBdt,
  formatDateTime,
  formatNumber,
} from "@/lib/dashboard";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function AdminTransactionsPage() {
  const { data, loading, error, refresh } = useDashboardData(
    "/api/admin/payments"
  );
  const payments = Array.isArray(data?.payments) ? data.payments : [];
  const totalValidRevenue = Number(data?.totalValidRevenue || 0);

  const [statusFilter, setStatusFilter] = useState("all");

  const counts = {
    all: payments.length,
    VALID: payments.filter((p) => p.status === "VALID").length,
    FAILED: payments.filter((p) => p.status === "FAILED").length,
    CANCELLED: payments.filter((p) => p.status === "CANCELLED").length,
  };

  const filteredPayments =
    statusFilter === "all"
      ? payments
      : payments.filter((p) => p.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Every SSLCommerz payment attempt, with the total revenue from valid
            transactions.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading && !data ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-[122px] animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))
        ) : (
          <>
            <StatCard
              label="Total Valid Revenue"
              value={formatBdt(totalValidRevenue)}
              hint="Only VALID transactions are counted"
              icon={Wallet}
              tone="emerald"
            />
            <StatCard
              label="Valid Payments"
              value={formatNumber(counts.VALID)}
              hint="Successful SSLCommerz payments"
              icon={CheckCircle2}
              tone="sky"
            />
            <StatCard
              label="Failed Payments"
              value={formatNumber(counts.FAILED)}
              hint="Unsuccessful payment attempts"
              icon={XCircle}
              tone="rose"
            />
            <StatCard
              label="Total Transactions"
              value={formatNumber(counts.all)}
              hint="Valid, failed and cancelled"
              icon={Receipt}
              tone="amber"
            />
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatusFilter(filter.value)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === filter.value
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
            }`}
          >
            {filter.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                statusFilter === filter.value
                  ? "bg-white/20 text-white"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {counts[filter.value]}
            </span>
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <Receipt className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">
            {statusFilter === "all"
              ? "No transactions recorded"
              : `No ${statusFilter.toLowerCase()} transactions`}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            {statusFilter === "all"
              ? "Payments will appear here once users start checking out."
              : "Try another status filter to see other transactions."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Operator</th>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredPayments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-stone-50/60">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-stone-700">
                        {payment.tranId || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="block max-w-[200px] truncate text-stone-800">
                        {payment.buyerEmail || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="block max-w-[200px] truncate text-stone-600">
                        {payment.operatorEmail || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-stone-800">
                      {payment.cropName || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-stone-900">
                      {formatBdt(payment.amount)}
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {payment.cardType || "Unknown"}
                    </td>
                    <td className="px-4 py-3">
                      <TransactionStatusBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-500">
                      {formatDateTime(payment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
