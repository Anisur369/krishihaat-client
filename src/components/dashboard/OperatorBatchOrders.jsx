"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ClipboardList,
  MapPin,
  Package,
  RefreshCw,
  Scale,
  Sprout,
  Wallet,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import EmptyState from "@/components/shared/EmptyState";
import BatchImage from "@/components/shared/BatchImage";
import {
  BatchStatusBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/Badges";
import useDashboardData from "@/hooks/useDashboardData";
import { formatBdt, formatDate, formatNumber } from "@/lib/dashboard";

function InfoPill({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
      <Icon className="h-4 w-4 shrink-0 text-emerald-700" />
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
          {label}
        </p>
        <p className="truncate text-xs font-semibold text-stone-900">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function OperatorBatchOrders({ batchId }) {
  const { data, loading, error, refresh } = useDashboardData(
    `/api/batches/${encodeURIComponent(batchId)}/orders`
  );

  const batch = data?.batch || null;
  const orders = Array.isArray(data?.orders) ? data.orders : [];
  const summary = data?.summary || {};

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/dashboard/operator/my-batches"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Batches
        </Link>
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
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-3xl border border-stone-200 bg-white" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[122px] animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white" />
        </div>
      ) : !batch ? (
        !error && (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <h2 className="text-lg font-bold text-stone-900">
              Batch not found
            </h2>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
              This batch may have been deleted or does not belong to your
              operator account.
            </p>
            <Link
              href="/dashboard/operator/my-batches"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Back to My Batches
            </Link>
          </div>
        )
      ) : (
        <>
          <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="flex items-start gap-4">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
                  {batch.image ? (
                    <BatchImage
                      src={batch.image}
                      alt={batch.title || batch.cropName || "Harvest batch"}
                      category={batch.category}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
                      <Sprout className="h-7 w-7 text-emerald-600/70" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {batch.cropName || batch.category || "Crop"}
                    </span>
                    <BatchStatusBadge status={batch.status} />
                  </div>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
                    {batch.title || "Harvest batch"}
                  </h1>
                  <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-stone-600">
                    {batch.description || "No description provided."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <InfoPill
                icon={MapPin}
                label="District"
                value={batch.district || "Bangladesh"}
              />
              <InfoPill
                icon={Calendar}
                label="Harvest date"
                value={formatDate(batch.harvestDate)}
              />
              <InfoPill
                icon={Package}
                label="Stock"
                value={`${formatNumber(batch.availableKg)} / ${formatNumber(
                  batch.totalKg
                )} kg available`}
              />
              <InfoPill
                icon={Wallet}
                label="Price per kg"
                value={formatBdt(batch.pricePerKg)}
              />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={formatNumber(summary.totalOrders)}
              hint="All pre-orders for this batch"
              icon={ClipboardList}
              tone="emerald"
            />
            <StatCard
              label="Total Kg Sold"
              value={`${formatNumber(summary.totalKgSold)} kg`}
              hint="From paid pre-orders"
              icon={Scale}
              tone="sky"
            />
            <StatCard
              label="Kg Left"
              value={`${formatNumber(summary.kgLeft)} kg`}
              hint="Available for new pre-orders"
              icon={Package}
              tone="amber"
            />
            <StatCard
              label="Revenue"
              value={formatBdt(summary.revenue)}
              hint="Paid orders in this batch"
              icon={Wallet}
              tone="stone"
            />
          </div>

          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                User Orders
              </h2>
              <p className="mt-0.5 text-sm text-stone-600">
                Contact and delivery details for every pre-order in this batch.
              </p>
            </div>

            {orders.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No orders yet"
                description="User pre-orders for this batch will appear here as soon as they are placed."
              />
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs lg:block">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[980px] text-left text-sm">
                      <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                        <tr>
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Delivery</th>
                          <th className="px-4 py-3">Quantity</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Order Status</th>
                          <th className="px-4 py-3">Payment</th>
                          <th className="px-4 py-3">Placed</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {orders.map((order) => (
                          <tr
                            key={order._id}
                            className="align-top hover:bg-stone-50/60"
                          >
                            <td className="px-4 py-3">
                              <p className="font-semibold text-stone-900">
                                {order.buyerName || "User"}
                              </p>
                              <p className="mt-0.5 text-xs text-stone-500">
                                {order.buyerPhone || "No phone"}
                              </p>
                              <p className="text-xs text-stone-500">
                                {order.buyerEmail || "—"}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-xs font-semibold text-stone-700">
                                {order.deliveryDistrict || "—"}
                              </p>
                              <p className="mt-0.5 max-w-[240px] whitespace-pre-line text-xs text-stone-500">
                                {order.deliveryAddress || "—"}
                              </p>
                            </td>
                            <td className="px-4 py-3 font-semibold text-stone-900">
                              {formatNumber(order.quantityKg)} kg
                            </td>
                            <td className="px-4 py-3 font-semibold text-stone-900">
                              {formatBdt(order.totalAmount)}
                            </td>
                            <td className="px-4 py-3">
                              <OrderStatusBadge status={order.status} />
                            </td>
                            <td className="px-4 py-3">
                              <PaymentStatusBadge
                                status={order.paymentStatus}
                              />
                            </td>
                            <td className="px-4 py-3 text-xs text-stone-500">
                              {formatDate(order.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile cards */}
                <div className="space-y-3 lg:hidden">
                  {orders.map((order) => (
                    <article
                      key={order._id}
                      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-stone-900">
                            {order.buyerName || "User"}
                          </p>
                          <p className="mt-0.5 text-xs text-stone-500">
                            {order.buyerPhone || "No phone"} ·{" "}
                            {order.buyerEmail || "—"}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold text-stone-900">
                          {formatBdt(order.totalAmount)}
                        </p>
                      </div>

                      <div className="mt-3 rounded-xl bg-stone-50 p-3 text-xs">
                        <p className="text-stone-500">Delivery address</p>
                        <p className="mt-0.5 font-semibold text-stone-800">
                          {order.deliveryDistrict || "—"}
                        </p>
                        <p className="mt-0.5 whitespace-pre-line text-stone-600">
                          {order.deliveryAddress || "—"}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700">
                          {formatNumber(order.quantityKg)} kg
                        </span>
                        <OrderStatusBadge status={order.status} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                        <span className="ml-auto text-[11px] text-stone-500">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
