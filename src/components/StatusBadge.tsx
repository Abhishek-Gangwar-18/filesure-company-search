import type { CompanyStatus } from "../types/company";

const styles: Record<CompanyStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  Amalgamated: "bg-sky-50 text-sky-700 ring-sky-600/15",
  "Strike Off": "bg-slate-100 text-slate-700 ring-slate-600/15",
  "Under Liquidation": "bg-amber-50 text-amber-800 ring-amber-600/20",
};

export function StatusBadge({ status }: { status: CompanyStatus }) {
  return <span className={`inline-flex max-w-[125px] items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold leading-4 ring-1 ring-inset sm:max-w-none sm:text-[11px] ${styles[status]}`}><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />{status}</span>;
}
