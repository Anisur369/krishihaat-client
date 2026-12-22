"use client";

import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  Sprout,
  Wallet,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import useDashboardData from "@/hooks/useDashboardData";
import useAuth from "@/hooks/useAuth";
import { formatBdt, formatNumber } from "@/lib/dashboard";

export default function UserOverviewPage() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useDashboardData("/api/user/stats");
  const stats = data || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
            <ShoppingBag className="h-3.5 w-3.5" />
            User Dashboard
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Track your harvest pre-orders, payments and spending in one place.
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
              label="Total Orders"
              value={formatNumber(stats.totalOrders)}
              hint="All pre-orders you have placed"
              icon={ShoppingBag}
              tone="emerald"
            />
            <StatCard
              label="Active Orders"
              value={formatNumber(stats.activeOrders)}
              hint="Confirmed or dispatched"
              icon={Package}
              tone="sky"
            />
            <StatCard
              label="Total Kg Purchased"
              value={`${formatNumber(stats.totalKgPurchased)} kg`}
              hint="From paid pre-orders"
              icon={Sprout}
              tone="amber"
            />
            <StatCard
              label="Total Spent"
              value={formatBdt(stats.totalSpent)}
              hint="Across paid pre-orders"
              icon={Wallet}
              tone="stone"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link
          href="/dashboard/user/orders"
          className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <ArrowRight className="h-4 w-4 text-stone-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
          </div>
          <h2 className="mt-4 text-base font-bold text-stone-900">My Orders</h2>
          <p className="mt-1 text-sm text-stone-600">
            View every pre-order, delivery status and payment badge.
          </p>
        </Link>

        <Link
          href="/dashboard/user/payments"
          className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <CreditCard className="h-5 w-5" />
            </span>
            <ArrowRight className="h-4 w-4 text-stone-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
          </div>
          <h2 className="mt-4 text-base font-bold text-stone-900">
            Payment History
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Review transaction IDs, methods and SSLCommerz statuses.
          </p>
        </Link>
      </div>

      {loading && !data && (
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Loading your latest figures...
        </div>
      )}
    </div>
  );
}
