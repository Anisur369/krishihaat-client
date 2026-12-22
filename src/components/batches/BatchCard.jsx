import Link from "next/link";
import BatchImage from "@/components/shared/BatchImage";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Package,
  Sprout,
  Store,
} from "lucide-react";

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

function BatchGridCard({ batch }) {
  const batchId = batch._id || batch.id;
  const availableKg = Number(batch.availableKg ?? 0);
  const pricePerKg = Number(batch.pricePerKg ?? batch.pricePerkg ?? 0);
  const isSoldOut = availableKg <= 0;

  return (
    <article className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-stone-100">
        {batch.image ? (
          <BatchImage
            src={batch.image}
            alt={batch.title || batch.cropName || "Harvest batch"}
            category={batch.category}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
            <Sprout className="h-10 w-10 text-emerald-600/60" />
          </div>
        )}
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

export default BatchGridCard;
