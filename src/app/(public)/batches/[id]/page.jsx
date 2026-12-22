import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Package,
  Scale,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import { API_BASE } from "@/lib/api";
import PreOrderForm from "@/components/batches/PreOrderForm";
import BatchImage from "@/components/shared/BatchImage";

const STATUS_STYLES = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-800",
  dispatched: "border-sky-200 bg-sky-50 text-sky-800",
  delivered: "border-stone-200 bg-stone-100 text-stone-700",
  cancelled: "border-rose-200 bg-rose-50 text-rose-800",
};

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

function formatBdt(value) {
  return `BDT ${Number(value || 0).toLocaleString("en-US")}`;
}

async function fetchBatch(id) {
  try {
    const res = await fetch(
      `${API_BASE}/api/batches/${encodeURIComponent(id)}`,
      { cache: "no-store" }
    );

    if (res.status === 400 || res.status === 404) {
      return { batch: null, error: null };
    }
    if (!res.ok) {
      return {
        batch: null,
        error: "Failed to load this harvest batch from the server.",
      };
    }

    const data = await res.json();
    const batch = data?.batch ?? null;
    if (batch) {
      const harvestTime = batch.harvestDate
        ? new Date(batch.harvestDate).getTime()
        : NaN;
      batch.harvestPassed = Number.isFinite(harvestTime)
        ? harvestTime < Date.now()
        : false;
    }
    return { batch, error: null };
  } catch {
    return {
      batch: null,
      error: `Unable to reach the server at ${API_BASE}.`,
    };
  }
}

async function BatchDetail({ params }) {
  const { id } = await params;
  const { batch, error } = await fetchBatch(id);

  if (error) {
    return (
      <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
            {error}
          </div>
          <div className="mt-6 text-center">
            <Link
              href="/batches"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Batches
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!batch) notFound();

  const availableKg = Number(batch.availableKg ?? 0);
  const totalKg = Number(batch.totalKg ?? 0);
  const pricePerKg = Number(batch.pricePerKg ?? batch.pricePerkg ?? 0);
  const minOrderKg = Number(batch.minOrderKg ?? 1);
  const deliveryCharge = Number(batch.deliveryCharge ?? 0);
  const isSoldOut = availableKg <= 0;
  const status = batch.status || "open";
  const soldPct =
    totalKg > 0
      ? Math.min(100, Math.max(0, ((totalKg - availableKg) / totalKg) * 100))
      : 0;

  return (
    <main className="min-h-[75vh] bg-stone-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/batches"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all batches
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-stone-200 bg-stone-100">
              {batch.image ? (
                <BatchImage
                  src={batch.image}
                  alt={batch.title || batch.cropName || "Harvest batch"}
                  category={batch.category}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
                  <Sprout className="h-16 w-16 text-emerald-600/60" />
                </div>
              )}
              <span
                className={`absolute left-4 top-4 inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                  STATUS_STYLES[status] || STATUS_STYLES.open
                }`}
              >
                {status}
              </span>
              {isSoldOut && (
                <span className="absolute right-4 top-4 rounded-full bg-rose-700 px-3 py-1 text-xs font-semibold text-white">
                  Sold Out
                </span>
              )}
            </div>

            <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Sprout className="h-3.5 w-3.5" />
                {batch.cropName || batch.category || "Crop"}
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                {batch.title || batch.cropName || "Harvest batch"}
              </h1>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-600 sm:text-base">
                {batch.description ||
                  "No additional description has been provided for this harvest batch."}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:col-span-2">
                  <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    <span>Available stock</span>
                    <span className="text-emerald-800">
                      {availableKg.toLocaleString("en-US")} /{" "}
                      {totalKg.toLocaleString("en-US")} kg
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isSoldOut ? "bg-rose-500" : "bg-emerald-600"
                      }`}
                      style={{ width: `${100 - soldPct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-stone-500">
                    {(totalKg - availableKg).toLocaleString("en-US")} kg already
                    pre-ordered
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:col-span-2">
                  <Store className="h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Operator summary
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {batch.farmName || "Verified Farm"}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-600">
                      {batch.operatorName || "Verified operator"}
                      {batch.district ? ` · ${batch.district}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                  <MapPin className="h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      District
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {batch.district || "Bangladesh"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                  <Calendar className="h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Harvest Date
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {formatHarvestDate(batch.harvestDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:col-span-2">
                  <Truck className="h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Delivery Charge
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {formatBdt(deliveryCharge)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-2">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Price per kg
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900">
                {formatBdt(pricePerKg)}
              </p>

              <dl className="mt-6 space-y-3 border-t border-stone-100 pt-5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <Package className="h-4 w-4 text-emerald-700" />
                    Available
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {availableKg.toLocaleString("en-US")} kg
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-stone-600">
                    <Scale className="h-4 w-4 text-emerald-700" />
                    Total batch
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {totalKg.toLocaleString("en-US")} kg
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-stone-600">Minimum order</dt>
                  <dd className="font-semibold text-stone-900">
                    {minOrderKg.toLocaleString("en-US")} kg
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-stone-600">Sold by</dt>
                  <dd className="text-right font-semibold text-stone-900">
                    {batch.operatorName || batch.farmName || "Verified Farm"}
                  </dd>
                </div>
              </dl>

              <PreOrderForm batch={batch} />

              <Link
                href="/batches"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
              >
                Browse all batches
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function BatchDetailSkeleton() {
  return (
    <main className="min-h-[75vh] bg-stone-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-4 w-36 animate-pulse rounded bg-stone-200" />
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="aspect-[4/3] w-full animate-pulse rounded-3xl bg-stone-200" />
            <div className="mt-6 h-64 animate-pulse rounded-3xl bg-stone-200" />
          </div>
          <div className="lg:col-span-2">
            <div className="h-96 animate-pulse rounded-3xl bg-stone-200" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function BatchDetailPage({ params }) {
  return (
    <Suspense fallback={<BatchDetailSkeleton />}>
      <BatchDetail params={params} />
    </Suspense>
  );
}
