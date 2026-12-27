import { ListFilter, RotateCcw } from "lucide-react";

interface FilterPanelProps {
  states: string[];
  statuses: string[];
  state: string;
  status: string;
  onStateChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClear: () => void;
  hasFilters: boolean;
}

const selectClass = "mt-1.5 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

export function FilterPanel(props: FilterPanelProps) {
  return (
    <section aria-label="Filter company results" className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
      <div className="flex items-center gap-2 pb-1 text-sm font-bold text-slate-700 sm:min-w-32">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500"><ListFilter size={16} aria-hidden="true" /></span>
        Refine results
      </div>
      <label className="min-w-0 flex-1 text-xs font-semibold text-slate-600">
        Registered state
        <select value={props.state} onChange={(event) => props.onStateChange(event.target.value)} className={selectClass}>
          <option value="">All states</option>
          {props.states.map((state) => <option key={state} value={state}>{state}</option>)}
        </select>
      </label>
      <label className="min-w-0 flex-1 text-xs font-semibold text-slate-600">
        Company status
        <select value={props.status} onChange={(event) => props.onStatusChange(event.target.value)} className={selectClass}>
          <option value="">All statuses</option>
          {props.statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>
      <button type="button" onClick={props.onClear} disabled={!props.hasFilters} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-transparent px-3 text-sm font-semibold text-slate-500 transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-800 disabled:opacity-35 sm:mb-0">
        <RotateCcw size={15} aria-hidden="true" /> Reset filters
      </button>
    </section>
  );
}
