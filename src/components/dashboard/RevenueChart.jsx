"use client";

import { BarChart3 } from "lucide-react";
import { formatBdt } from "@/lib/dashboard";

export default function RevenueChart({ data = [] }) {
  const rows = (Array.isArray(data) ? data : [])
    .filter((item) => Number(item?.revenue || 0) > 0)
    .sort((a, b) => Number(b.revenue || 0) - Number(a.revenue || 0));

  const max = rows.reduce(
    (highest, item) => Math.max(highest, Number(item.revenue || 0)),
    0
  );
  const total = rows.reduce((sum, item) => sum + Number(item.revenue || 0), 0);

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <BarChart3 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Revenue by crop
              </h2>
              <p className="text-xs text-stone-500">
                Validated SSLCommerz payments grouped by crop name
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-2 text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Total revenue
          </p>
          <p className="text-sm font-extrabold text-emerald-900">
            {formatBdt(total)}
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 text-center">
          <BarChart3 className="h-8 w-8 text-stone-400" />
          <p className="mt-2 text-sm font-semibold text-stone-700">
            No validated payments yet
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Revenue by crop will appear here after users complete payments.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <div className="min-w-[420px]">
            <div className="relative h-56 rounded-2xl border border-stone-100 bg-gradient-to-b from-stone-50/60 to-white px-4 pb-2 pt-6">
              <div className="pointer-events-none absolute inset-x-4 top-1/4 border-t border-dashed border-stone-200" />
              <div className="pointer-events-none absolute inset-x-4 top-1/2 border-t border-dashed border-stone-200" />
              <div className="pointer-events-none absolute inset-x-4 top-3/4 border-t border-dashed border-stone-200" />

              <div className="relative flex h-full items-end gap-3">
                {rows.map((item) => {
                  const revenue = Number(item.revenue || 0);
                  const pct = max > 0 ? Math.max(6, (revenue / max) * 100) : 0;
                  return (
                    <div
                      key={item._id || "unknown"}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <p className="max-w-full truncate text-[11px] font-bold text-stone-700">
                        {formatBdt(revenue)}
                      </p>
                      <div
                        className="w-full max-w-16 rounded-t-xl bg-gradient-to-t from-emerald-700 to-emerald-400 shadow-sm transition-all"
                        style={{ height: `${pct}%` }}
                        title={`${item._id || "Unknown"}: ${formatBdt(revenue)}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-2 flex gap-3 px-4">
              {rows.map((item) => (
                <p
                  key={item._id || "unknown"}
                  className="min-w-0 flex-1 truncate text-center text-[11px] font-medium text-stone-600"
                  title={item._id || "Unknown"}
                >
                  {item._id || "Unknown"}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
