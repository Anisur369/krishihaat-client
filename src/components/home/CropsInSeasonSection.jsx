"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarRange,
  Apple,
  Carrot,
  Wheat,
  Fish,
  Droplets,
  Flame,
} from "lucide-react";

const SEASONAL_CROPS = [
  {
    category: "Fruit",
    featured: "Himsagar Mango & Lychee",
    season: "May to July",
    origin: "Rajshahi & Dinajpur",
    description:
      "Tree-ripened regional mangoes and sweet lychees pre-booked straight from orchard cooperatives.",
    icon: Apple,
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    image: "/images/crop-fruit.webp",
  },
  {
    category: "Vegetable",
    featured: "Winter Gourd & Cauliflower",
    season: "November to March",
    origin: "Bogura & Jashore",
    description:
      "Field-fresh vegetables harvested to order with minimal handling and clear farm origin.",
    icon: Carrot,
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    image: "/images/crop-vegetable.webp",
  },
  {
    category: "Rice & Grain",
    featured: "Chinigura & Kataribhog",
    season: "November to January",
    origin: "Dinajpur & Naogaon",
    description:
      "Aromatic heirloom grains cured and milled by local grower groups for authentic home kitchens.",
    icon: Wheat,
    badgeClass: "bg-yellow-50 text-yellow-800 border-yellow-200",
    image: "/images/crop-rice.webp",
  },
  {
    category: "Fish",
    featured: "Padma Rui & River Fish",
    season: "Year-Round Peaks",
    origin: "Rajshahi & Khulna",
    description:
      "Chilled river harvests dispatched promptly after catch with transparent batch sourcing.",
    icon: Fish,
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    image: "/images/crop-fish.webp",
  },
  {
    category: "Honey & Dairy",
    featured: "Sundarbans Raw Honey",
    season: "April to June",
    origin: "Satkhira & Sirajganj",
    description:
      "Unprocessed forest honey and farm-fresh dairy lots backed by verified producer profiles.",
    icon: Droplets,
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
    image: "/images/crop-honey.webp",
  },
  {
    category: "Spice",
    featured: "Sun-Dried Chili & Turmeric",
    season: "February to April",
    origin: "Rangpur & Pabna",
    description:
      "Single-origin whole spices dried on farm yards without middlemen blending.",
    icon: Flame,
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    image: "/images/crop-spice.webp",
  },
];

export default function CropsInSeasonSection({ crops = [] }) {
  const cards = SEASONAL_CROPS.map((item) => {
    const matchedCrop = Array.isArray(crops)
      ? crops.find(
          (c) =>
            (c?.category || "").toLowerCase() === item.category.toLowerCase() &&
            c?.isActive !== false
        )
      : null;

    return {
      ...item,
      featured: matchedCrop?.name || item.featured,
      season: matchedCrop?.season || item.season,
      image: matchedCrop?.image || item.image || "/images/hero-farm.webp",
    };
  });

  return (
    <section
      id="crops-in-season"
      className="border-t border-stone-200/80 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Master Categories
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Crops in Season
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
              Explore active harvest categories curated by admins and fulfilled by
              verified cooperatives.
            </p>
          </div>

          <Link
            href="/batches"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-emerald-300 hover:bg-emerald-50/50"
          >
            Browse All Batches
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.category}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
                whileHover={{ y: -4 }}
                className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/40 shadow-xs transition-shadow hover:bg-white hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-stone-100">
                  <img
                    src={item.image}
                    alt={`${item.category} - ${item.featured}`}
                    onError={(e) => {
                      e.currentTarget.src = "/images/hero-farm.webp";
                    }}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                  <span
                    className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-2xs ${item.badgeClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
                      <CalendarRange className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{item.season}</span>
                      <span aria-hidden="true">•</span>
                      <span className="truncate">{item.origin}</span>
                    </div>

                    <h3 className="text-lg font-bold text-stone-900">
                      {item.featured}
                    </h3>
                    <p className="text-sm leading-relaxed text-stone-600">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-stone-200/70 pt-4">
                    <Link
                      href={`/batches?category=${encodeURIComponent(item.category)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                    >
                      Explore {item.category}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
