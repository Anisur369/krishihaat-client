"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Layers,
  Package,
  PlusCircle,
  RefreshCw,
  Scale,
  Sprout,
  Wallet,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import useAuth from "@/hooks/useAuth";
import useDashboardData from "@/hooks/useDashboardData";
import { formatBdt, formatNumber } from "@/lib/dashboard";

export default function OperatorOverviewPage() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useDashboardData(
    "/api/operator/stats"
  );
  const stats = data || {};
  const verified = Boolean(user?.isVerified);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Sprout className="h-3.5 w-3.5" />
            Operator Dashboard
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Harvest Overview
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Track your batches, sold kilograms and validated payment revenue.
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

      {!verified && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              Your account is waiting for admin verification. You can create
              batches after you are verified.
            </p>
            <p className="mt-1 text-xs text-amber-800">
              An admin can verify your operator account from the Manage Users
              page.
            </p>
          </div>
        </div>
      )}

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
              label="Total Batches"
              value={formatNumber(stats.totalBatches)}
              hint="All harvest batches you posted"
              icon={Layers}
              tone="emerald"
            />
            <StatCard
              label="Open Batches"
              value={formatNumber(stats.openBatches)}
              hint="Currently accepting pre-orders"
              icon={Package}
              tone="sky"
            />
            <StatCard
              label="Total Kg Sold"
              value={`${formatNumber(stats.totalKgSold)} kg`}
              hint="Reserved across your batches"
              icon={Scale}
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {verified ? (
          <Link
            href="/dashboard/operator/add-batch"
            className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <PlusCircle className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-stone-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
            </div>
            <h2 className="mt-4 text-base font-bold text-stone-900">
              Add a Harvest Batch
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Publish an upcoming harvest with kg capacity and price per kg.
            </p>
          </Link>
        ) : (
          <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/50 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <PlusCircle className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-bold text-stone-900">
              Add a Harvest Batch
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Locked until an admin verifies your operator account.
            </p>
          </div>
        )}

        <Link
          href="/dashboard/operator/my-batches"
          className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Package className="h-5 w-5" />
            </span>
            <ArrowRight className="h-4 w-4 text-stone-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
          </div>
          <h2 className="mt-4 text-base font-bold text-stone-900">My Batches</h2>
          <p className="mt-1 text-sm text-stone-600">
            Edit batches, update statuses and open each batch&apos;s user list.
          </p>
        </Link>
      </div>
    </div>
  );
}
