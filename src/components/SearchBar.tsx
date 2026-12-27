import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blue-700" size={20} aria-hidden="true" />
      <label htmlFor="company-search" className="sr-only">Search by company name, previous name or company number</label>
      <input
        id="company-search"
        type="text"
        value={value}
        maxLength={MAX_INPUT_LENGTH}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Company name, previous name or company number"
        aria-label="Search companies"
        autoComplete="off"
        spellCheck={false}
        className="h-[58px] w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-12 pr-12 text-sm font-medium text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 sm:h-14 sm:text-base"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600">
          <X size={17} />
        </button>
      )}
    </div>
  );
}

const MAX_INPUT_LENGTH = 1000;
