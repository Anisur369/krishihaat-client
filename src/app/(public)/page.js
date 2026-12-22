import { Suspense } from "react";
import CropsInSeasonSection from "@/components/home/CropsInSeasonSection";
import HeroBanner from "@/components/home/HeroBanner";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import OpenBatchesSection from "@/components/home/OpenBatchesSection";
import TrustAndTestimonialsSection from "@/components/home/TrustAndTestimonialsSection";
import { API_BASE } from "@/lib/api";

async function fetchJson(path) {
  try {
    const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function OpenBatchesWithData() {
  const data = await fetchJson("/api/batches?status=open&limit=20");
  const batches = Array.isArray(data)
    ? data
    : Array.isArray(data?.batches)
    ? data.batches
    : [];
  return <OpenBatchesSection batches={batches} />;
}

async function CropsWithData() {
  const data = await fetchJson("/api/crops");
  const crops = Array.isArray(data)
    ? data
    : Array.isArray(data?.crops)
    ? data.crops
    : [];
  return <CropsInSeasonSection crops={crops} />;
}

function SectionSkeleton({ label }) {
  return (
    <section className="bg-white py-16 sm:py-20" aria-label={`Loading ${label}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-4 w-28 animate-pulse rounded-full bg-stone-200" />
        <div className="mt-3 h-9 w-64 animate-pulse rounded-xl bg-stone-200" />
        <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded-full bg-stone-100" />
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-2xl bg-stone-100"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <HeroBanner />
      <Suspense fallback={<SectionSkeleton label="open harvest batches" />}>
        <OpenBatchesWithData />
      </Suspense>
      <HowItWorksSection />
      <Suspense fallback={<SectionSkeleton label="seasonal crops" />}>
        <CropsWithData />
      </Suspense>
      <TrustAndTestimonialsSection />
    </>
  );
}
