import { Suspense } from "react";
import PaymentFailure from "@/components/payment/PaymentFailure";

function PaymentSkeleton() {
  return (
    <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PaymentSkeleton />}>
      <PaymentFailure variant="cancel" />
    </Suspense>
  );
}
