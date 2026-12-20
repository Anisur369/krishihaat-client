import fetchBatches from "./fetchBatches";

async function BatchesContent({ searchParams }) {
  const { batches, total, page, totalPages, error } =await fetchBatches(searchParams);
  

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            Harvest Directory
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Open Harvest Batches
          </h1>
          <p className="max-w-2xl text-sm text-stone-600 sm:text-base">
            Search, filter by crop category or district, and pre-order
            directly from verified cooperatives.
          </p>
        </div>
        <p className="text-sm font-medium text-stone-600">
          Showing{" "}
          <span className="font-bold text-stone-900">{batches.length}</span> of{" "}
          <span className="font-bold text-stone-900">{total}</span> batches
        </p>
      </div>

      {/* বাকি error / empty state / grid / pagination অংশ অপরিবর্তিত */}
    </>
  );
}

export default BatchesContent;