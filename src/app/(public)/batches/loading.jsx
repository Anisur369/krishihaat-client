import BatchesHeader from "@/components/batches/BatchesHeader";

export default function BatchesLoading() {
  return (
    <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-24 animate-pulse rounded-2xl bg-white" />

        <div className="mt-8">
          <BatchesHeader loading />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-2xl bg-stone-200"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
