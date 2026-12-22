import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BASE_BUTTON =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-xl border px-3 text-sm font-semibold transition";

function pageWindow(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const result = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push("ellipsis");
    result.push(page);
  });
  return result;
}

export default function PaginationBar({
  page = 1,
  totalPages = 1,
  searchParams = {},
  basePath = "/batches",
  className = "",
}) {
  const currentPage = Math.max(1, Number(page) || 1);
  const lastPage = Math.max(1, Number(totalPages) || 1);
  if (lastPage <= 1) return null;

  const buildHref = (nextPage) => {
    const params = new URLSearchParams();
    for (const key of ["search", "category", "district", "sort", "ai"]) {
      const value = searchParams?.[key];
      if (value !== undefined && value !== null && String(value) !== "") {
        params.set(key, String(value));
      }
    }
    params.set("page", String(nextPage));
    return `${basePath}?${params.toString()}`;
  };

  const previousDisabled = currentPage <= 1;
  const nextDisabled = currentPage >= lastPage;

  return (
    <nav
      aria-label="Batches pagination"
      className={`mt-12 flex flex-wrap items-center justify-center gap-2 ${className}`}
    >
      {previousDisabled ? (
        <span
          aria-disabled="true"
          className={`${BASE_BUTTON} pointer-events-none border-stone-200 bg-stone-100 text-stone-400`}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </span>
      ) : (
        <Link
          href={buildHref(currentPage - 1)}
          className={`${BASE_BUTTON} border-stone-300 bg-white text-stone-700 hover:bg-stone-50`}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Link>
      )}

      {pageWindow(currentPage, lastPage).map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden="true"
            className="px-1 text-sm font-semibold text-stone-400"
          >
            …
          </span>
        ) : (
          <Link
            key={item}
            href={buildHref(item)}
            aria-current={item === currentPage ? "page" : undefined}
            className={`${BASE_BUTTON} ${
              item === currentPage
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {item}
          </Link>
        )
      )}

      {nextDisabled ? (
        <span
          aria-disabled="true"
          className={`${BASE_BUTTON} pointer-events-none border-stone-200 bg-stone-100 text-stone-400`}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </span>
      ) : (
        <Link
          href={buildHref(currentPage + 1)}
          className={`${BASE_BUTTON} border-stone-300 bg-white text-stone-700 hover:bg-stone-50`}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
