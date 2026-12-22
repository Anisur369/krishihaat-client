export default function BatchDetailLoading() {
  return (
    <main className="min-h-[75vh] bg-stone-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-4 w-36 animate-pulse rounded bg-stone-200" />
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="aspect-[4/3] w-full animate-pulse rounded-3xl bg-stone-200" />
            <div className="mt-6 h-64 animate-pulse rounded-3xl bg-stone-200" />
          </div>
          <div className="lg:col-span-2">
            <div className="h-96 animate-pulse rounded-3xl bg-stone-200" />
          </div>
        </div>
      </div>
    </main>
  );
}
