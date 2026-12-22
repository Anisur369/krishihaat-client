"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  SearchCheck,
  Scale,
  ShieldCheck,
  Truck,
  ArrowRight,
} from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Choose a Harvest",
    description:
      "Browse open harvest batches from admin-verified farmer cooperatives across Bangladesh, complete with crop season, district, and farm details.",
    icon: SearchCheck,
  },
  {
    step: "02",
    title: "Pre-order in kg",
    description:
      "Select your desired quantity in whole kilograms—meeting the batch minimum—with live price calculation before the harvest date closes.",
    icon: Scale,
  },
  {
    step: "03",
    title: "Pay Securely",
    description:
      "Complete your BDT pre-order online through SSLCommerz with server-verified totals and instant transaction tracking.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Get It Delivered After Harvest",
    description:
      "Track your batch from Open to Dispatched and Delivered as produce moves straight from the farm to your doorstep.",
    icon: Truck,
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-stone-200/80 bg-stone-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Simple Process
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              How KrishiHaat Works
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
              Cutting out 3 to 4 middlemen so farmers get fair advance demand and
              city households get traceable harvests.
            </p>
          </div>

          <Link
            href="/about"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-emerald-300 hover:bg-emerald-50/50"
          >
            Learn More
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -4 }}
                className="flex h-full w-full flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold tracking-wider text-stone-600">
                      STEP {item.step}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 h-1 w-12 rounded-full bg-emerald-600/30" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
