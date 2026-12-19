import Link from "next/link";
import { Suspense } from "react";
import {
  Calendar,
  MapPin,
  Package,
  Sprout,
  Store,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import BatchFilters from "@/components/batches/BatchFilters";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// export const dynamic = "force-dynamic";

function formatHarvestDate(dateValue) {
  if (!dateValue) return "Upcoming";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Upcoming";
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildPageHref(currentParams, nextPage) {
  const sp = new URLSearchParams();
  if (currentParams.search) sp.set("search", currentParams.search);
  if (currentParams.category) sp.set("category", currentParams.category);
  if (currentParams.district) sp.set("district", currentParams.district);
  if (currentParams.sort) sp.set("sort", currentParams.sort);
  sp.set("page", String(nextPage));
  return `/batches?${sp.toString()}`;
}

async function fetchBatches(searchParams) {
  const page = Math.max(1, Number(searchParams?.page) || 1);
  const limit = 9;

  const qs = new URLSearchParams();
  qs.set("status", "open");
  qs.set("page", String(page));
  qs.set("limit", String(limit));

  if (searchParams?.search) qs.set("search", String(searchParams.search));
  if (searchParams?.category) qs.set("category", String(searchParams.category));
  if (searchParams?.district) qs.set("district", String(searchParams.district));
  if (searchParams?.sort) qs.set("sort", String(searchParams.sort));

  try {
    const res = await fetch(`${API_BASE}/api/batches?${qs.toString()}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        batches: [],
        total: 0,
        page,
        totalPages: 1,
        error: "Failed to load harvest batches from server.",
      };
    }

    const data = await res.json();
    const batches = Array.isArray(data)
      ? data
      : Array.isArray(data?.batches)
      ? data.batches
      : [];
    const total = Number(data?.total ?? batches.length);
    const totalPages = Math.max(
      1,
      Number(data?.totalPages) || Math.ceil(total / limit) || 1
    );

    return { batches, total, page, totalPages, error: null };
  } catch {
    return {
      batches: [],
      total: 0,
      page,
      totalPages: 1,
      error: "Unable to reach the server at http://localhost:5000.",
    };
  }
}

function BatchGridCard({ batch }) {
  const batchId = batch._id || batch.id;
  const availableKg = Number(batch.availableKg ?? 0);
  const pricePerKg = Number(batch.pricePerKg ?? batch.pricePerkg ?? 0);
  const isSoldOut = availableKg <= 0;

  return (
    <article className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-stone-100">
        <img
          src={batch.image || "/images/hero-farm.webp"}
          alt={batch.title || batch.cropName || "Harvest batch"}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-2xs">
          <Sprout className="h-3.5 w-3.5 text-emerald-700" />
          {batch.cropName || "Crop"}
        </span>
        {isSoldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-700 px-2.5 py-1 text-xs font-semibold text-white">
            Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <h2 className="line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug text-stone-900">
            {batch.title}
          </h2>

          <div className="grid grid-cols-2 gap-2 text-xs text-stone-600">
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span className="truncate">{batch.district || "Bangladesh"}</span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span className="truncate">
                {formatHarvestDate(batch.harvestDate)}
              </span>
            </div>
            <div className="col-span-2 flex items-center gap-1.5 truncate">
              <Store className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span className="truncate">
                {batch.farmName || batch.operatorName || "Verified Farm"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-stone-100 pt-4">
          <div className="mb-3.5 flex items-baseline justify-between gap-2">
            <div>
              <span className="text-xl font-extrabold text-stone-900">
                BDT {pricePerKg}
              </span>
              <span className="text-xs font-medium text-stone-500"> / kg</span>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                isSoldOut
                  ? "bg-rose-50 text-rose-700"
                  : "bg-emerald-50 text-emerald-800"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              {isSoldOut ? "0 kg left" : `${availableKg} kg left`}
            </span>
          </div>

          {isSoldOut ? (
            <button
              type="button"
              disabled
              className="flex w-full cursor-not-allowed items-center justify-center rounded-xl bg-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-500"
            >
              Sold Out
            </button>
          ) : (
            <Link
              href={batchId ? `/batches/${batchId}` : "/batches"}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              View Details
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function BatchesPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const { batches, total, page, totalPages, error } =
    await fetchBatches(resolvedParams);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Harvest Directory
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Open Harvest Batches
            </h1>
            <p className="max-w-2xl text-sm text-stone-600 sm:text-base">
              Search, filter by crop category or district, and pre-order
              directly from verified cooperatives.
            </p>
          </div>
          <p className="text-sm font-medium text-stone-600">
            Showing <span className="font-bold text-stone-900">{batches.length}</span>{" "}
            of <span className="font-bold text-stone-900">{total}</span> batches
          </p>
        </div>

        {/* Client URL SearchParam Filters */}
        <div className="mt-8">
          <Suspense fallback={<div className="h-24 rounded-2xl bg-white" />}>
            <BatchFilters />
          </Suspense>
        </div>

        {error ? (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
            {error}
          </div>
        ) : batches.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <p className="text-lg font-bold text-stone-900">
              No matching harvest batches found
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-500">
              Try clearing your search keyword, switching crop category, or
              selecting another district.
            </p>
            <Link
              href="/batches"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Reset Filters
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch, index) => (
                <BatchGridCard
                  key={batch._id || batch.id || index}
                  batch={batch}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Batches pagination"
                className="mt-12 flex flex-wrap items-center justify-center gap-2"
              >
                <Link
                  href={buildPageHref(resolvedParams || {}, Math.max(1, page - 1))}
                  aria-disabled={page <= 1}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-sm font-medium ${
                    page <= 1
                      ? "pointer-events-none border-stone-200 bg-stone-100 text-stone-400"
                      : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Link>

                {pageNumbers.map((num) => (
                  <Link
                    key={num}
                    href={buildPageHref(resolvedParams || {}, num)}
                    aria-current={num === page ? "page" : undefined}
                    className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                      num === page
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    {num}
                  </Link>
                ))}

                <Link
                  href={buildPageHref(
                    resolvedParams || {},
                    Math.min(totalPages, page + 1)
                  )}
                  aria-disabled={page >= totalPages}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-sm font-medium ${
                    page >= totalPages
                      ? "pointer-events-none border-stone-200 bg-stone-100 text-stone-400"
                      : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
}
