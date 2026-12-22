"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Package,
  RefreshCw,
  ShoppingBag,
  Sprout,
} from "lucide-react";
import BatchImage from "@/components/shared/BatchImage";
import useDashboardData from "@/hooks/useDashboardData";
import {
  formatBdt,
  formatDate,
  formatNumber,
  humanizeStatus,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from "@/lib/dashboard";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

function StatusBadge({ status, styles }) {
  const key = String(status || "").toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        styles[key] || "border-stone-200 bg-stone-100 text-stone-700"
      }`}
    >
      {humanizeStatus(key)}
    </span>
  );
}

function PaymentBadge({ status }) {
  const key = String(status || "unpaid").toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        PAYMENT_STATUS_STYLES[key] ||
        "border-stone-200 bg-stone-100 text-stone-700"
      }`}
    >
      {PAYMENT_STATUS_LABELS[key] || humanizeStatus(key)}
    </span>
  );
}

function BatchThumb({ order }) {
  return (
    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
      {order.image ? (
        <BatchImage
          src={order.image}
          alt={order.batchTitle || order.cropName || "Harvest batch"}
          category={order.category}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
          <Sprout className="h-5 w-5 text-emerald-600/70" />
        </div>
      )}
    </div>
  );
}

export default function UserOrdersPage() {
  const [status, setStatus] = useState("all");
  const { data, loading, error, refresh } = useDashboardData("/api/orders/my");
  const allOrders = Array.isArray(data?.orders) ? data.orders : [];

  const orders =
    status === "all"
      ? allOrders
      : allOrders.filter(
          (order) => String(order.status || "").toLowerCase() === status
        );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Every harvest batch you have pre-ordered, with delivery and payment
            status.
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
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setStatus(item.value)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              status === item.value
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
            }`}
          >
            {item.label}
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
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            {allOrders.length === 0 ? (
              <ShoppingBag className="h-7 w-7" />
            ) : (
              <Package className="h-7 w-7" />
            )}
          </div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">
            {allOrders.length === 0
              ? "No pre-orders yet"
              : `No ${status} orders`}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            {allOrders.length === 0
              ? "Browse open harvest batches and place your first farm-to-home pre-order."
              : "Try another status filter to see your other orders."}
          </p>
          <Link
            href="/batches"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Browse Harvests
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">Farm</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Harvest</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-stone-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <BatchThumb order={order} />
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-stone-900">
                              {order.batchTitle ||
                                order.cropName ||
                                "Harvest batch"}
                            </p>
                            <Link
                              href={
                                order.batchId
                                  ? `/batches/${order.batchId}`
                                  : "/batches"
                              }
                              className="text-xs font-medium text-emerald-700 hover:underline"
                            >
                              View batch
                            </Link>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {order.farmName || "Verified Farm"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-900">
                        {formatNumber(order.quantityKg)} kg
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-900">
                        {formatBdt(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {formatDate(order.harvestDate)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          status={order.status}
                          styles={ORDER_STATUS_STYLES}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1.5">
                          <PaymentBadge status={order.paymentStatus} />
                          {String(
                            order.paymentStatus || "unpaid"
                          ).toLowerCase() === "unpaid" && (
                            <Link
                              href={`/payment/${order._id}`}
                              className="text-xs font-semibold text-emerald-700 hover:underline"
                            >
                              Pay Now →
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {orders.map((order) => (
              <article
                key={order._id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <BatchThumb order={order} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-stone-900">
                      {order.batchTitle || order.cropName || "Harvest batch"}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {order.farmName || "Verified Farm"} ·{" "}
                      {formatDate(order.harvestDate)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-stone-50 p-3 text-xs">
                  <div>
                    <p className="text-stone-500">Quantity</p>
                    <p className="font-semibold text-stone-900">
                      {formatNumber(order.quantityKg)} kg
                    </p>
                  </div>
                  <div>
                    <p className="text-stone-500">Total</p>
                    <p className="font-semibold text-stone-900">
                      {formatBdt(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadge
                    status={order.status}
                    styles={ORDER_STATUS_STYLES}
                  />
                  <PaymentBadge status={order.paymentStatus} />
                  {String(
                    order.paymentStatus || "unpaid"
                  ).toLowerCase() === "unpaid" && (
                    <Link
                      href={`/payment/${order._id}`}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Pay Now →
                    </Link>
                  )}
                  <Link
                    href={
                      order.batchId ? `/batches/${order.batchId}` : "/batches"
                    }
                    className="ml-auto text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    View batch
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
