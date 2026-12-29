import { Building2, CalendarDays, Hash, MapPin, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import type { SearchMatch } from "../types/company";
import { formatCapital, formatDate } from "../utils/formatters";
import { StatusBadge } from "./StatusBadge";
import { HighlightText } from "./HighlightText";

const matchLabels: Record<Exclude<SearchMatch["matchedBy"], "all records">, string> = {
  "company number": "Company number match",
  "current name": "Current name match",
  "previous name": "Previous name match",
  "similar name": "Similar name match",
};

export function CompanyCard({ match, query }: { match: SearchMatch; query: string }) {
  const { company, matchedBy } = match;
  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_3px_14px_-10px_rgba(15,23,42,0.18)] transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_18px_38px_-24px_rgba(30,64,175,0.28)] sm:p-6">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-400 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100"><Building2 size={19} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-bold uppercase tracking-[0.11em] text-slate-400">
            <span>Company record</span><span className="text-slate-300">/</span>
            <span className="inline-flex min-w-0 items-center gap-1 font-semibold tracking-normal text-slate-500"><Hash size={11} /><span className="break-all"><HighlightText text={company.company_number} ranges={match.matchedRanges?.company_number} query={query} /></span></span>
          </div>
          <h3 className="break-words text-[15px] font-bold leading-6 tracking-tight text-slate-950 sm:text-base"><HighlightText text={company.name} ranges={match.matchedRanges?.name} query={query} /></h3>
          {company.old_name && <p className="mt-1 break-words text-xs leading-5 text-slate-500">Previously known as <span className="font-semibold text-slate-700"><HighlightText text={company.old_name} ranges={match.matchedRanges?.old_name} query={query} /></span></p>}
        </div>
        <div className="shrink-0"><StatusBadge status={company.status} /></div>
      </div>

      <div className="mt-5 grid flex-1 grid-cols-2 gap-x-3 gap-y-4 border-t border-slate-100 pt-4 sm:grid-cols-3 sm:gap-x-4">
        <Detail icon={<MapPin size={15} />} label="Registered state" value={company.state} />
        <Detail icon={<CalendarDays size={15} />} label="Incorporated" value={formatDate(company.incorporated)} />
        <div className="col-span-2 sm:col-span-1"><Detail icon={<Wallet size={15} />} label="Paid-up capital" value={formatCapital(company.paid_up_capital_inr)} /></div>
      </div>

      {matchedBy !== "all records" && (
        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-100"><span className="h-1.5 w-1.5 rounded-full bg-blue-500" />{matchLabels[matchedBy]}</span>
        </div>
      )}
    </article>
  );
}

function Detail({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <span className="mt-0.5 shrink-0 text-slate-400">{icon}</span>
      <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">{label}</p><p className="mt-1 break-words text-xs font-semibold leading-5 text-slate-700 sm:text-sm">{value}</p></div>
    </div>
  );
}
