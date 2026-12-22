"use client";

import Link from "next/link";
import {
  ArrowRight,
  Layers,
  Package,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Sprout,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import RevenueChart from "@/components/dashboard/RevenueChart";
import StatCard from "@/components/dashboard/StatCard";
import useDashboardData from "@/hooks/useDashboardData";
import { formatBdt, formatNumber } from "@/lib/dashboard";

const QUICK_LINKS = [
  {
    href: "/dashboard/admin/crops",
    title: "Manage Crops",
    description: "Add, edit or deactivate the crops available to operators.",
    icon: Sprout,
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    href: "/dashboard/admin/users",
    title: "Manage Users",
    description: "Verify operators and review every registered account.",
    icon: Users,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    href: "/dashboard/admin/batches",
    title: "All Batches",
    description: "Monitor every harvest batch and its current status.",
    icon: Package,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    href: "/dashboard/admin/transactions",
    title: "Transactions",
    description: "Inspect SSLCommerz payments and validated revenue.",
    icon: Receipt,
    tone: "bg-stone-100 text-stone-700",
  },
];

export default function AdminOverviewPage() {
  const { data, loading, error, refresh } = useDashboardData(
    "/api/admin/stats"
  );
  const stats = data || {};
  const pendingOperators = Number(stats.pendingOperators || 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Dashboard
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Monitor users, harvest batches and validated revenue across
            KrishiHaat.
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
              label="Total Users"
              value={formatNumber(stats.totalUsers)}
              hint="Users, operators and admins"
              icon={Users}
              tone="emerald"
            />
            <StatCard
              label="Total Operators"
              value={formatNumber(stats.totalOperators)}
              hint={
                pendingOperators > 0
                  ? `${formatNumber(pendingOperators)} awaiting verification`
                  : "All operators verified"
              }
              icon={UserCheck}
              tone="sky"
            />
            <StatCard
              label="Total Batches"
              value={formatNumber(stats.totalBatches)}
              hint="All harvest batches ever posted"
              icon={Layers}
              tone="amber"
            />
            <StatCard
              label="Total Revenue"
              value={formatBdt(stats.totalRevenue)}
              hint="Sum of VALID payments"
              icon={Wallet}
              tone="stone"
            />
          </>
        )}
      </div>

      {pendingOperators > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
          <div className="flex items-start gap-2.5">
            <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <span className="font-semibold">
                {formatNumber(pendingOperators)} operator
                {pendingOperators === 1 ? "" : "s"}
              </span>{" "}
              {pendingOperators === 1 ? "is" : "are"} waiting for admin
              verification. Verified operators can start publishing batches.
            </p>
          </div>
          <Link
            href="/dashboard/admin/users"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
          >
            Review operators
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <RevenueChart data={stats.revenueByCategory || []} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${link.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-stone-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
              </div>
              <h2 className="mt-4 text-sm font-bold text-stone-900">
                {link.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {link.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
