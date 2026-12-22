import { Suspense } from "react";
import OperatorBatchOrders from "@/components/dashboard/OperatorBatchOrders";

function BatchOrdersSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-4 w-36 animate-pulse rounded bg-stone-200" />
      <div className="h-28 animate-pulse rounded-3xl border border-stone-200 bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[122px] animate-pulse rounded-2xl border border-stone-200 bg-white"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white" />
    </div>
  );
}

async function BatchOrdersContent({ params }) {
  const { id } = await params;
  return <OperatorBatchOrders batchId={id} />;
}

export default function OperatorBatchOrdersPage({ params }) {
  return (
    <Suspense fallback={<BatchOrdersSkeleton />}>
      <BatchOrdersContent params={params} />
    </Suspense>
  );
}
