import { Suspense } from "react";
import Navbar from "@/components/shared/Navbar";

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center border-b border-stone-200/90 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <span className="text-xl font-bold tracking-tight text-stone-900">
        Krishi<span className="text-emerald-700">Haat</span>
      </span>
    </header>
  );
}

export default function NavbarSlot() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <Navbar />
    </Suspense>
  );
}
