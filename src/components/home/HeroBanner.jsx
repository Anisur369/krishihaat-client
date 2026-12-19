"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sprout, ShieldCheck, Truck, Sparkles } from "lucide-react";

const HERO_HIGHLIGHTS = [
  { label: "Districts Covered", value: "64" },
  { label: "Middlemen Cut", value: "0" },
  { label: "Payment Flow", value: "SSLCommerz" },
];

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden border-b border-stone-200/80 bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50/60">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20 lg:px-8">
        {/* Left Copy & CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="space-y-6 lg:col-span-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-2xs">
            <Sprout className="h-4 w-4 text-emerald-700" />
            Farm-to-Home Harvest Pre-Order Platform
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            Pre-order This Season&apos;s Harvest,{" "}
            <span className="text-emerald-700">Straight From the Farmer</span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Reserve traceable mangoes, lychees, aromatic rice, honey, and river
            fish from verified farmer cooperatives before harvest—fair prices
            for growers, fresh batches for your home.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/batches"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                Browse Harvests
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 transition hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                Sell Your Harvest
              </Link>
            </motion.div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-stone-200/80 pt-6 sm:max-w-lg">
            {HERO_HIGHLIGHTS.map((item) => (
              <div key={item.label}>
                <p className="text-xl font-bold text-stone-900 sm:text-2xl">
                  {item.value}
                </p>
                <p className="text-xs font-medium text-stone-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Visual Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white p-4 shadow-lg">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-emerald-900">
              <img
                src="https://dukaan.b-cdn.net/2000x2000/webp/projecteagle/images/57435d35-bb3c-49f1-bc49-c4f0829e46b0.jpg"
                alt="Fresh harvest pre-order from verified Bangladeshi farms"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/15 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600/95 px-2 py-0.5 text-[11px] font-semibold">
                    <Sparkles className="h-3 w-3" />
                    Early Harvest
                  </span>
                  <p className="mt-1.5 text-sm font-semibold">
                    Rajshahi Himsagar Mango
                  </p>
                  <p className="text-xs text-stone-200">
                    Pre-order by kg • BDT 120/kg
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-left">
              <div className="flex items-start gap-2.5 rounded-2xl bg-stone-50 p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <p className="text-xs font-semibold text-stone-900">
                    Verified Cooperatives
                  </p>
                  <p className="text-[11px] text-stone-500">
                    Admin-approved operators
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl bg-stone-50 p-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <p className="text-xs font-semibold text-stone-900">
                    Tracked Dispatch
                  </p>
                  <p className="text-[11px] text-stone-500">
                    Live batch status updates
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
