import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FilterX,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useCompanies } from "./hooks/useCompanies";
import { searchCompanies, MAX_QUERY_LENGTH } from "./lib/search";
import { filterMatches, getFilterOptions } from "./lib/filters";
import { SearchBar } from "./components/SearchBar";
import { FilterPanel } from "./components/FilterPanel";
import { CompanyCard } from "./components/CompanyCard";
import { EmptyState } from "./components/EmptyState";
import { Pagination } from "./components/Pagination";
import { formatCount } from "./utils/formatters";

const PAGE_SIZE = 20;
const EXAMPLES = ["Bluepeak", "Everline Foods", "U26441RJ1988PLC100137"];

export default function App() {
  const {companies,fuse,loading,error,skippedRows,} = useCompanies();
  const [query, setQuery] = useState("");
  const [state, setState] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const options = useMemo(() => getFilterOptions(companies), [companies]);
  const hasFilters = Boolean(state || status);
  const hasQuery = Boolean(query.trim());
  const normalizedQueryLength = query.normalize("NFKC").trim().length;
  const tooLong = normalizedQueryLength > MAX_QUERY_LENGTH;

  const searched = useMemo(
    () => tooLong
      ? []
      : hasQuery
        ? searchCompanies(companies, fuse, query)
        : companies.map((company) => ({ company, matchedBy: "all records" as const, score: 1 })),
    [companies, fuse, query, tooLong, hasQuery],
  );
  const filtered = useMemo(
    () => filterMatches(searched, { state, status }),
    [searched, state, status],
  );

  useEffect(() => setPage(1), [query, state, status]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstResult = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastResult = Math.min(page * PAGE_SIZE, filtered.length);

  function resetAll() {
    setQuery("");
    setState("");
    setStatus("");
    setPage(1);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f7fb] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-700 text-white"><Building2 size={21} /></div>
            <div><p className="font-bold tracking-tight text-slate-950">Filesure</p><p className="text-xs text-slate-500">Company intelligence</p></div>
          </div>
          <div className="mb-8 h-8 w-64 animate-pulse rounded-lg bg-slate-200" />
          <div className="mb-4 h-16 animate-pulse rounded-2xl bg-white shadow-sm" />
          <div className="grid gap-4 md:grid-cols-2">{[1, 2, 3, 4].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white" />)}</div>
          <p className="mt-6 text-center text-sm text-slate-500">Preparing the company directory…</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f7fb] px-5 py-12">
        <div role="alert" className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-[0_18px_50px_-24px_rgba(15,23,42,0.2)]">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600"><Building2 size={25} /></div>
          <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-950">We couldn't load the directory</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{error}</p>
          <p className="mt-4 text-xs leading-5 text-slate-400">Please check your connection and try refreshing the page.</p>
          <button onClick={() => window.location.reload()} className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">Try again <ArrowRight size={16} /></button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href={import.meta.env.BASE_URL} className="flex min-w-0 items-center gap-3" aria-label="Filesure company search home">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-900/15"><Building2 size={20} aria-hidden="true" /></span>
            <span className="min-w-0"><span className="block text-[15px] font-extrabold tracking-tight text-slate-950">Filesure</span><span className="block text-[11px] font-medium tracking-wide text-slate-500">COMPANY INTELLIGENCE</span></span>
          </a>
          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-800 sm:flex">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
            Directory available
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 sm:hidden"><ShieldCheck size={15} className="text-emerald-600" /> Verified dataset</div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-11 lg:px-8">
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#102a56] via-[#153b75] to-[#244f9a] px-5 py-8 text-white shadow-[0_24px_70px_-34px_rgba(22,55,112,0.65)] sm:px-9 sm:py-10 lg:px-12 lg:py-12">
          <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-16 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-36 right-1/4 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="relative max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-blue-100 backdrop-blur">
              <Sparkles size={13} /> SMART COMPANY LOOKUP <span className="text-blue-200/60">·</span> {companies.length.toLocaleString("en-IN")} RECORDS
            </div>
            <h1 className="mt-5 max-w-2xl text-[2rem] font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]">Find the right company.<br className="hidden sm:block" /> <span className="text-blue-200">Confidently.</span></h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100/85 sm:text-base sm:leading-7">Search registered names, previous names or company numbers. Find close matches even when the spelling isn't quite right.</p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-blue-100/90 sm:text-sm">
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-300" /> Typo-tolerant search</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-300" /> Previous names included</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-300" /> Refine by state and status</span>
            </div>
          </div>
        </section>

        <section className="relative z-10 -mt-5 px-0 sm:-mt-6 sm:px-5" aria-label="Company search and filters">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_16px_45px_-24px_rgba(15,23,42,0.24)] sm:p-5">
            <div className="mb-2 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-[0.12em] text-slate-500"><Search size={14} /> Search the directory</div>
            <SearchBar value={query} onChange={setQuery} />
            <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-xs">
              <span className="mr-1 font-semibold text-slate-500">Popular searches</span>
              {EXAMPLES.map((example) => (
                <button key={example} type="button" onClick={() => setQuery(example)} className="max-w-full truncate rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">{example}</button>
              ))}
            </div>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <FilterPanel states={options.states} statuses={options.statuses} state={state} status={status} onStateChange={setState} onStatusChange={setStatus} onClear={() => { setState(""); setStatus(""); }} hasFilters={hasFilters} />
            </div>
          </div>
        </section>
          {skippedRows > 0 && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-amber-200
                bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              {skippedRows} invalid CSV{" "}
              {skippedRows === 1 ? "row was" : "rows were"} skipped.
              Showing {companies.length} valid company records.
            </div>
          )}
        <section className="mt-9 sm:mt-11" aria-live="polite" aria-busy={loading}>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-100 text-blue-700"><SlidersHorizontal size={17} /></span>
                <div><h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">Company results</h2><p className="mt-0.5 text-xs text-slate-500">A clearer view of every matching record</p></div>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                <span className="font-bold tabular-nums text-slate-950">{formatCount(filtered.length)}</span> {filtered.length === 1 ? "company" : "companies"} found
                {hasQuery ? <> for <span className="font-semibold text-slate-800">“{query.trim().slice(0, 60)}{query.trim().length > 60 ? "…" : ""}”</span></> : " in the directory"}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 text-xs text-slate-500 sm:justify-end">
              {filtered.length > 0 && <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 font-medium tabular-nums">Showing {firstResult}–{lastResult} of {filtered.length}</span>}
              <span className="hidden text-slate-400 sm:inline">20 results per page</span>
            </div>
          </div>

          {tooLong ? (
            <div role="alert" className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 sm:p-5">
              <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700"><FilterX size={18} /></div>
              <div><p className="font-semibold">That search is a little too long</p><p className="mt-1 leading-6 text-amber-900/80">Your query has {normalizedQueryLength} characters after normalization. Shorten it to {MAX_QUERY_LENGTH} characters or fewer to search the directory.</p></div>
            </div>
          ) : visible.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
                {visible.map((match) => <CompanyCard key={match.company.company_number} match={match} query={query} />)}
              </div>
              <div className="mt-7"><Pagination page={page} pageCount={pageCount} onPageChange={setPage} /></div>
            </>
          ) : (
            <EmptyState
              hasQuery={hasQuery}
              hasFilters={hasFilters}
              onReset={resetAll}
              invalidQuery={
                hasQuery &&
                !/[a-z0-9]/i.test(query.normalize("NFKC"))
              }
            />
          )}
        </section>

        <footer className="mt-14 border-t border-slate-200 pt-6">
          <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><Building2 size={15} className="text-slate-400" /> Filesure <span className="font-normal text-slate-400">· Company intelligence</span></div>
            <p className="max-w-2xl text-[11px] leading-5 text-slate-400 sm:text-right">Demonstration dataset. Verify critical company information against authoritative records before relying on it.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
