function BatchesHeader({ shown = 0, total = 0, loading = false }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="space-y-2">
        <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          Harvest Directory
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Open Harvest Batches
        </h1>
        <p className="max-w-2xl text-sm text-stone-600 sm:text-base">
          Search, filter by crop category or district, and pre-order directly
          from verified cooperatives.
        </p>
      </div>
      <p className="text-sm font-medium text-stone-600">
        Showing{" "}
        {loading ? (
          <>
            <span className="inline-block h-4 w-5 animate-pulse rounded bg-stone-200 align-middle" />{" "}
            of{" "}
            <span className="inline-block h-4 w-5 animate-pulse rounded bg-stone-200 align-middle" />
          </>
        ) : (
          <>
            <span className="font-bold text-stone-900">{shown}</span> of{" "}
            <span className="font-bold text-stone-900">{total}</span>
          </>
        )}{" "}
        batches
      </p>
    </div>
  );
}

export default BatchesHeader;
