import { ArrowRight, SearchX } from "lucide-react";

export function EmptyState({
  hasQuery,
  hasFilters,
  onReset,
  invalidQuery = false,
}: {
  hasQuery: boolean;
  hasFilters: boolean;
  onReset: () => void;
  invalidQuery?: boolean;
}) {
  const heading = invalidQuery
    ? "Enter a valid search"
    : "No companies found";

  const description = invalidQuery
    ? "Enter a company name, previous name, or registration number using letters or numbers."
    : hasQuery
      ? "We couldn't find a close match. Check the spelling, try fewer words, search a previous company name, or use the registration number."
      : "No companies match these filters. Try another state or company status, or clear the filters to see the full directory.";

  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:px-8 sm:py-16">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200">
        <SearchX size={24} aria-hidden="true" />
      </div>

      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
        {invalidQuery ? "Invalid search" : "No matching records"}
      </p>

      <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-950">
        {heading}
      </h2>

      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
        {description}
      </p>

      {(hasFilters || hasQuery) && (
        <button
          type="button"
          onClick={onReset}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Clear search and filters <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}
