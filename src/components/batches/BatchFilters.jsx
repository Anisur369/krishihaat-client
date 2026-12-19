"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";

const CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const DISTRICTS = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokathi",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const SORT_OPTIONS = [
  { value: "", label: "Latest Batches" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest-asc", label: "Harvest Date: Soonest" },
];

export default function BatchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "";
  const urlDistrict = searchParams.get("district") || "";
  const urlSort = searchParams.get("sort") || "";

  const [search, setSearch] = useState(urlSearch);
  const [category, setCategory] = useState(urlCategory);
  const [district, setDistrict] = useState(urlDistrict);
  const [sort, setSort] = useState(urlSort);

  useEffect(() => {
    setSearch(urlSearch);
    setCategory(urlCategory);
    setDistrict(urlDistrict);
    setSort(urlSort);
  }, [urlSearch, urlCategory, urlDistrict, urlSort]);

  const pushParams = (next) => {
    const params = new URLSearchParams();
    if (next.search?.trim()) params.set("search", next.search.trim());
    if (next.category) params.set("category", next.category);
    if (next.district) params.set("district", next.district);
    if (next.sort) params.set("sort", next.sort);
    params.set("page", "1");

    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  // Debounce search typing so server isn't hit on every keystroke
  useEffect(() => {
    if (search.trim() === urlSearch.trim()) return;

    const timer = setTimeout(() => {
      pushParams({ search, category, district, sort });
    }, 350);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    pushParams({ search, category, district, sort });
  };

  const handleReset = () => {
    setSearch("");
    setCategory("");
    setDistrict("");
    setSort("");
    router.push(pathname);
  };

  const hasActiveFilters = Boolean(
    urlSearch || urlCategory || urlDistrict || urlSort
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
        {/* Search by batch title or crop name */}
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search mango, lychee, batch title..."
            aria-label="Search harvest batches"
            className="w-full rounded-xl border border-stone-300 bg-stone-50/60 py-2.5 pl-10 pr-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        {/* Category Filter */}
        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => {
              const nextCategory = e.target.value;
              setCategory(nextCategory);
              pushParams({ search, category: nextCategory, district, sort });
            }}
            aria-label="Filter by crop category"
            className="w-full rounded-xl border border-stone-300 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-800 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* District Filter */}
        <div className="md:col-span-3">
          <select
            value={district}
            onChange={(e) => {
              const nextDistrict = e.target.value;
              setDistrict(nextDistrict);
              pushParams({ search, category, district: nextDistrict, sort });
            }}
            aria-label="Filter by district"
            className="w-full rounded-xl border border-stone-300 bg-stone-50/60 px-3.5 py-2.5 text-sm text-stone-800 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          >
            <option value="">All Districts (64)</option>
            {DISTRICTS.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Dropdown */}
        <div className="md:col-span-2">
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <select
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value;
                setSort(nextSort);
                pushParams({ search, category, district, sort: nextSort });
              }}
              aria-label="Sort harvest batches"
              className="w-full appearance-none rounded-xl border border-stone-300 bg-stone-50/60 py-2.5 pl-9 pr-3 text-sm text-stone-800 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value || "latest"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3.5 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
          <span>Filters are synced with the URL—reloading keeps results.</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      )}
    </form>
  );
}
