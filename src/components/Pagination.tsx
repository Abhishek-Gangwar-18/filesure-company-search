import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

/** Builds a compact page list with stable first/last-page access. */
export function getPaginationItems(
  page: number,
  pageCount: number,
  siblingCount = 1,
  boundaryCount = 1,
): PaginationItem[] {
  if (pageCount <= 0) return [];

  const current = Math.min(Math.max(1, page), pageCount);
  const range = (start: number, end: number) =>
    Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index);
  const totalVisible = boundaryCount * 2 + siblingCount * 2 + 1;

  if (pageCount <= totalVisible) return range(1, pageCount);

  const firstPages = range(1, boundaryCount);
  const lastPages = range(pageCount - boundaryCount + 1, pageCount);
  const start = Math.max(boundaryCount + 1, current - siblingCount);
  const end = Math.min(pageCount - boundaryCount, current + siblingCount);
  const showLeftEllipsis = start > boundaryCount + 1;
  const showRightEllipsis = end < pageCount - boundaryCount;

  if (!showLeftEllipsis && showRightEllipsis) {
    return [...range(1, Math.max(boundaryCount + siblingCount * 2, current + siblingCount)), "ellipsis-end", ...lastPages];
  }
  if (showLeftEllipsis && !showRightEllipsis) {
    return [...firstPages, "ellipsis-start", ...range(Math.min(pageCount - boundaryCount - siblingCount * 2 + 1, current - siblingCount), pageCount)];
  }
  if (showLeftEllipsis && showRightEllipsis) {
    return [...firstPages, "ellipsis-start", ...range(start, end), "ellipsis-end", ...lastPages];
  }
  return range(1, pageCount);
}

export function Pagination({ page, pageCount, onPageChange }: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;

  const desktopItems = getPaginationItems(page, pageCount, 2, 1);
  const mobileItems = getPaginationItems(page, pageCount, 1, 1);
  const buttonBase = "inline-flex h-9 min-w-8 items-center justify-center rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:h-10 sm:min-w-10";
  const pageButton = (target: number) =>
    `${buttonBase} border ${target === page
      ? "border-blue-700 bg-blue-700 text-white shadow-sm shadow-blue-900/15"
      : "border-transparent bg-white text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-950"}`;

  return (
    <nav aria-label="Company result pages" className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-sm shadow-slate-900/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-center text-xs text-slate-500 sm:text-left">
        Page <strong className="tabular-nums text-slate-900">{page}</strong> of <strong className="tabular-nums text-slate-900">{pageCount}</strong>
      </p>

      <div className="flex items-center justify-center gap-1 sm:gap-1.5" aria-label="Pagination controls">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Go to previous page"
          className={`${buttonBase} gap-1 border border-slate-200 px-2.5 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35 sm:px-3`}
        >
          <ChevronLeft size={16} />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          {desktopItems.map((item, index) => typeof item === "number" ? (
            <button key={item} type="button" onClick={() => onPageChange(item)} aria-label={`Go to page ${item}`} aria-current={item === page ? "page" : undefined} className={pageButton(item)}>{item}</button>
          ) : (
            <span key={`${item}-${index}`} aria-hidden="true" className="flex h-10 min-w-7 items-center justify-center text-sm font-semibold text-slate-400">…</span>
          ))}
        </div>
        <div className="flex items-center gap-0.5 sm:hidden">
          {mobileItems.map((item, index) => typeof item === "number" ? (
            <button key={item} type="button" onClick={() => onPageChange(item)} aria-label={`Go to page ${item}`} aria-current={item === page ? "page" : undefined} className={pageButton(item)}>{item}</button>
          ) : (
            <span key={`${item}-${index}`} aria-hidden="true" className="flex h-9 min-w-4 items-center justify-center text-sm font-semibold text-slate-400">…</span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Go to next page"
          className={`${buttonBase} gap-1 border border-blue-700 bg-blue-700 px-2.5 text-white shadow-sm shadow-blue-900/15 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-35 sm:px-3`}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
