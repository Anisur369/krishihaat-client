"use client";

import Link from "next/link";
import { motion } from "framer-motion";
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

function BatchCard({ batch, index }) {
  const batchId = batch._id || batch.id;
  const availableKg = Number(batch.availableKg ?? 0);
  const pricePerKg = Number(batch.pricePerKg ?? batch.pricePerkg ?? 0);
  const isSoldOut = availableKg <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
      whileHover={{ y: -4 }}
      className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition-shadow hover:shadow-md"
    >
      {/* Uniform Image Frame */}
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-stone-100">
        <BatchImage
          src={batch.image}
          alt={batch.title || batch.cropName || "Harvest batch"}
          category={batch.category}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-2xs backdrop-blur-xs">
            <Sprout className="h-3.5 w-3.5 text-emerald-700" />
            {batch.cropName || "Crop"}
          </span>
        </div>
        {isSoldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-stone-900/90 px-2.5 py-1 text-xs font-semibold text-white">
            Sold Out
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <h3 className="line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug text-stone-900">
            {batch.title}
          </h3>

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

        {/* Footer Price & Action */}
        <div className="mt-5 border-t border-stone-100 pt-4">
          <div className="mb-3.5 flex items-baseline justify-between gap-2">
            <div>
              <span className="text-xl font-extrabold text-stone-900">
                BDT {pricePerKg}
              </span>
              <span className="text-xs font-medium text-stone-500"> / kg</span>
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              <Package className="h-3.5 w-3.5" />
              {availableKg} kg left
            </div>
          </div>

          <Link
            href={batchId ? `/batches/${batchId}` : "/batches"}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            View Details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function OpenBatchesSection({ batches = [] }) {
  const openBatches = (Array.isArray(batches) ? batches : [])
    .filter(
      (item) =>
        (item?.status || "open") === "open" &&
        Number(item?.availableKg ?? 0) > 0
    )
    .slice(0, 6);

  return (
    <section className="bg-white py-16 sm:py-20" id="open-batches">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Live Pre-Orders
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Open Harvest Batches
            </h2>
            <p className="max-w-2xl text-sm text-stone-600 sm:text-base">
              Latest verified farm batches open for pre-order before harvest.
            </p>
          </div>

          <Link
            href="/batches"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-emerald-300 hover:bg-emerald-50/50"
          >
            View All Batches
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {openBatches.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-stone-300 bg-stone-50 px-6 py-14 text-center">
            <p className="text-base font-semibold text-stone-800">
              No open harvest batches available right now
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-500">
              New seasonal batches from verified cooperatives are added regularly.
              Check back soon or browse the batches directory.
            </p>
            <Link
              href="/batches"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Explore Batches
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {openBatches.map((batch, index) => (
              <BatchCard
                key={batch._id || batch.id || index}
                batch={batch}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
