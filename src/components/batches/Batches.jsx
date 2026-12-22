import { Suspense } from "react";
import HarvestAssistant from "@/components/ai/HarvestAssistant";
import BatchFilters from "./BatchFilters";
import BatchesContent from "./BatchesContent";
import BatchesHeader from "./BatchesHeader";


export default function BatchesPage({ searchParams }) {
  return (
    <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="h-24 rounded-2xl bg-white" ></div>}>
          <BatchFilters />
        </Suspense>

        <div className="mt-8">
          <Suspense
            fallback={
              <>
                <BatchesHeader loading />
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-80 animate-pulse rounded-2xl bg-stone-200"
                    />
                  ))}
                </div>
              </>
            }
          >
            <BatchesContent searchParams={searchParams} />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={null}>
        <HarvestAssistant />
      </Suspense>
    </main>
  );
}
