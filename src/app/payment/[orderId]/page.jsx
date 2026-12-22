import { Suspense } from "react";
import PaymentCheckout from "@/components/payment/PaymentCheckout";

function PaymentCheckoutSkeleton() {
  return (
    <main className="min-h-[75vh] bg-stone-50 py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="h-80 animate-pulse rounded-3xl bg-stone-200 lg:col-span-3" />
          <div className="h-80 animate-pulse rounded-3xl bg-stone-200 lg:col-span-2" />
        </div>
      </div>
    </main>
  );
}

export default function PaymentCheckoutPage() {
  return (
    <Suspense fallback={<PaymentCheckoutSkeleton />}>
      <PaymentCheckout />
    </Suspense>
  );
}
