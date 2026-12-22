"use client";

import { useState } from "react";
import {
  RefreshCw,
  Sprout,
} from "lucide-react";
import { BatchStatusBadge } from "@/components/dashboard/Badges";
import BatchImage from "@/components/shared/BatchImage";
import useDashboardData from "@/hooks/useDashboardData";
import {
  formatBdt,
  formatDate,
  formatNumber,
  humanizeStatus,
} from "@/lib/dashboard";

const STATUS_FILTERS = ["all", "open", "dispatched", "delivered", "cancelled"];

export default function AdminBatchesPage() {
  const { data, loading, error, refresh } = useDashboardData(
    "/api/admin/batches"
  );
  const batches = Array.isArray(data?.batches) ? data.batches : [];

  const [statusFilter, setStatusFilter] = useState("all");

  const counts = STATUS_FILTERS.reduce((acc, status) => {
    acc[status] =
      status === "all"
        ? batches.length
        : batches.filter((batch) => (batch.status || "open") === status).length;
    return acc;
  }, {});

  const filteredBatches =
    statusFilter === "all"
      ? batches
      : batches.filter((batch) => (batch.status || "open") === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            All Batches
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Read-only overview of every harvest batch posted by verified
            operators.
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

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === status
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
            }`}
          >
            {humanizeStatus(status)}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                statusFilter === status
                  ? "bg-white/20 text-white"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {counts[status]}
            </span>
          </button>
        ))}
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
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : filteredBatches.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Sprout className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">
            {statusFilter === "all"
              ? "No batches posted yet"
              : `No ${statusFilter} batches`}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            {statusFilter === "all"
              ? "Once verified operators publish harvests, they will appear here."
              : "Try another status filter to see other batches."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] text-left text-sm">
              <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Operator</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Harvest Date</th>
                  <th className="px-4 py-3">Sold / Total Kg</th>
                  <th className="px-4 py-3">Price / kg</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredBatches.map((batch) => {
                  const totalKg = Number(batch.totalKg || 0);
                  const availableKg = Number(batch.availableKg || 0);
                  const soldKg = Math.max(0, totalKg - availableKg);
                  const soldPct =
                    totalKg > 0
                      ? Math.min(100, Math.max(0, (soldKg / totalKg) * 100))
                      : 0;

                  return (
                    <tr key={batch._id} className="hover:bg-stone-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                            {batch.image ? (
                              <BatchImage
                                src={batch.image}
                                alt={batch.title || batch.cropName || "Batch"}
                                category={batch.category}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
                                <Sprout className="h-5 w-5 text-emerald-600/70" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-stone-900">
                              {batch.title || "Untitled batch"}
                            </p>
                            <p className="mt-0.5 max-w-[220px] truncate text-xs text-stone-500">
                              {batch.cropName || "Crop"}
                              {batch.category ? ` · ${batch.category}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="max-w-[180px] truncate font-medium text-stone-800">
                          {batch.operatorName || "Operator"}
                        </p>
                        <p className="max-w-[200px] truncate text-xs text-stone-500">
                          {batch.operatorEmail || "—"}
                        </p>
                        {batch.farmName && (
                          <p className="max-w-[200px] truncate text-xs text-stone-500">
                            {batch.farmName}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {batch.district || "—"}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {formatDate(batch.harvestDate)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-stone-900">
                          {formatNumber(soldKg)} / {formatNumber(totalKg)} kg
                        </p>
                        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className="h-full rounded-full bg-emerald-600"
                            style={{ width: `${soldPct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-stone-500">
                          {formatNumber(availableKg)} kg available
                        </p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-900">
                        {formatBdt(batch.pricePerKg)}
                      </td>
                      <td className="px-4 py-3">
                        <BatchStatusBadge status={batch.status} />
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
