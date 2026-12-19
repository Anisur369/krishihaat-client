"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Sprout,
  CreditCard,
  Truck,
  Quote,
  Star,
  ArrowRight,
} from "lucide-react";

const TRUST_POINTS = [
  {
    title: "Admin-Verified Cooperatives",
    description:
      "Every operator is manually reviewed and verified by the platform admin before listing a harvest batch.",
    icon: ShieldCheck,
  },
  {
    title: "Direct Farm Traceability",
    description:
      "See the exact district, cooperative name, crop season, and expected harvest date before you pre-order.",
    icon: Sprout,
  },
  {
    title: "Protected SSLCommerz Payments",
    description:
      "Totals are calculated on the server and payments are validated before inventory is deducted—preventing overselling.",
    icon: CreditCard,
  },
  {
    title: "Transparent Fulfillment",
    description:
      "Track orders live from Open to Dispatched and Delivered, with Refund Pending protection if a harvest fails.",
    icon: Truck,
  },
];

const TESTIMONIALS = [
  {
    name: "Farhana Yasmin",
    role: "Buyer • Dhaka",
    crop: "Rajshahi Himsagar Mango",
    rating: 5,
    quote:
      "Pre-ordering 10 kg directly from the orchard group was effortless. The mangoes arrived right after harvest, fresh and completely traceable.",
  },
  {
    name: "Mahmudul Hasan",
    role: "Buyer • Chattogram",
    crop: "Chinigura Aromatic Rice",
    rating: 5,
    quote:
      "No middlemen markup and clear delivery charges upfront. Knowing the cooperative behind the batch makes a big difference in quality.",
  },
  {
    name: "Nusrat Jahan",
    role: "Buyer • Sylhet",
    crop: "Sundarbans Raw Honey",
    rating: 5,
    quote:
      "Paying through SSLCommerz and checking my order status inside the dashboard gave me complete peace of mind from pre-order to delivery.",
  },
];

export default function TrustAndTestimonialsSection() {
  return (
    <section
      id="why-krishihaat"
      className="border-t border-stone-200/80 bg-stone-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Trust Points Header */}
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            Why Buy From Farmers
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Built on Trust, Transparency &amp; Fair Pricing
          </h2>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            Every step—from operator verification to atomic inventory locking—is
            designed to protect both growers and city buyers.
          </p>
        </div>

        {/* 4 Trust Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Buyer Testimonials */}
        <div className="mt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h3 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                What Our Buyers Say
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                Real pre-order experiences across Bangladesh.
              </p>
            </div>
            <Link
              href="/batches"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              Start Pre-Ordering
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item, index) => (
              <motion.figure
                key={item.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -4 }}
                className="flex h-full flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-emerald-700/40" />
                  </div>

                  <blockquote className="text-sm leading-relaxed text-stone-700">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <figcaption className="mt-6 border-t border-stone-100 pt-4">
                  <p className="text-sm font-bold text-stone-900">{item.name}</p>
                  <p className="text-xs text-stone-500">{item.role}</p>
                  <span className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                    Ordered: {item.crop}
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
