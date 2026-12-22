import Link from "next/link";
import { SearchX } from "lucide-react";
import fetchBatches from "./fetchBatches";
import BatchCard from "./BatchCard";
import BatchesHeader from "./BatchesHeader";
import PaginationBar from "./PaginationBar";
import EmptyState from "@/components/shared/EmptyState";

async function BatchesContent({ searchParams }) {
  const resolvedParams = (await searchParams) || {};
  const { batches, total, page, totalPages, error } =
    await fetchBatches(resolvedParams);

  return (
    <>
      <BatchesHeader shown={batches.length} total={total} />

      {error ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
          {error}
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching harvest batches found"
          description="Try clearing your search keyword, switching crop category, or selecting another district."
          className="mt-8"
          action={
            <Link
              href="/batches"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Reset Filters
            </Link>
          }
        />
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <BatchCard
                key={batch._id || batch.id || index}
                batch={batch}
              />
            ))}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            searchParams={resolvedParams}
            basePath="/batches"
          />
        </>
      )}
    </>
  );
}

export default BatchesContent;
