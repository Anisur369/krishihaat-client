import Link from "next/link";
import { ArrowLeft, Sprout } from "lucide-react";
import NavbarSlot from "@/components/shared/NavbarSlot";
import Footer from "@/components/shared/Footer";

function FarmNotFoundIllustration() {
  return (
    <svg
      viewBox="0 0 360 180"
      className="mx-auto h-40 w-full max-w-sm"
      role="img"
      aria-label="Farm field 404 illustration"
    >
      {/* Sky & sun */}
      <rect x="0" y="0" width="360" height="180" rx="24" fill="#ecfdf5" />
      <circle cx="300" cy="44" r="22" fill="#fde68a" />

      {/* Rolling hills */}
      <path
        d="M0 132 Q95 96 190 128 T360 120 L360 180 L0 180 Z"
        fill="#a7f3d0"
      />
      <path
        d="M0 148 Q120 124 235 148 T360 142 L360 180 L0 180 Z"
        fill="#047857"
      />

      {/* Wooden signpost */}
      <rect x="174" y="88" width="12" height="62" rx="3" fill="#78350f" />
      <path
        d="M112 68 H242 L258 84 L242 100 H112 Z"
        fill="#d97706"
        stroke="#92400e"
        strokeWidth="2"
      />
      <text
        x="178"
        y="89"
        textAnchor="middle"
        fill="#fffbeb"
        fontSize="20"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        404
      </text>

      {/* Sprouts on left & right */}
      <path
        d="M72 150 V126 M72 134 Q58 124 56 134 Q64 140 72 134 M72 130 Q86 120 88 130 Q80 136 72 130"
        stroke="#065f46"
        strokeWidth="3"
        strokeLinecap="round"
        fill="#34d399"
      />
      <path
        d="M286 146 V124 M286 132 Q274 124 272 132 Q279 138 286 132 M286 128 Q298 120 300 128 Q293 134 286 128"
        stroke="#065f46"
        strokeWidth="3"
        strokeLinecap="round"
        fill="#34d399"
      />
    </svg>
  );
}

export default function NotFound() {
  return (
    <>
      <NavbarSlot />
      <main className="flex min-h-[75vh] items-center justify-center bg-stone-50 px-4 py-16">
      <div className="w-full max-w-xl rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <FarmNotFoundIllustration />

        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Sprout className="h-3.5 w-3.5" />
          Route Not Found
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Looks like this field is empty
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
          The harvest batch or page you are looking for does not exist, may have
          expired, or was moved.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/batches"
            className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            Browse Batches
          </Link>
        </div>
      </div>
    </main>
      <Footer />
    </>
  );
}
