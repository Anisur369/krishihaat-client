import { Leaf } from "lucide-react";

export default function Loading() {
  return (
    <div
      className="min-h-[70vh] w-full bg-stone-50/70 px-4 py-10 sm:px-6 lg:px-8"
      role="status"
      aria-live="polite"
      aria-label="Loading KrishiHaat"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Top brand spinner indicator */}
        <div className="flex items-center justify-between border-b border-stone-200/80 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <Leaf className="h-5 w-5 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3.5 w-36 animate-pulse rounded-full bg-stone-200" />
              <div className="h-2.5 w-52 animate-pulse rounded-full bg-stone-200/80" />
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
            <span className="text-xs font-medium text-stone-500">
              Loading fresh harvest data...
            </span>
          </div>
        </div>

        {/* Hero / summary skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <div className="h-3 w-24 animate-pulse rounded bg-stone-200" />
              <div className="mt-3 h-7 w-28 animate-pulse rounded-lg bg-stone-200/90" />
              <div className="mt-2 h-2.5 w-20 animate-pulse rounded bg-stone-100" />
            </div>
          ))}
        </div>

        {/* Cards grid skeleton (matches 3-col batches grid) */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs"
            >
              <div className="h-48 w-full animate-pulse bg-stone-200" />
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-5 w-20 animate-pulse rounded-full bg-emerald-100" />
                  <div className="h-4 w-16 animate-pulse rounded bg-stone-200" />
                </div>
                <div className="h-5 w-3/4 animate-pulse rounded bg-stone-200" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-stone-100" />
                <div className="flex items-center justify-between pt-3">
                  <div className="h-6 w-24 animate-pulse rounded bg-stone-200" />
                  <div className="h-9 w-28 animate-pulse rounded-lg bg-emerald-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
