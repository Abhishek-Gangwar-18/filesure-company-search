import type { Company, SearchMatch } from "../types/company";

export interface CompanyFilters {
  state: string;
  status: string;
}

export function filterMatches(
  matches: SearchMatch[],
  filters: CompanyFilters,
): SearchMatch[] {
  return matches.filter(({ company }) =>
    (!filters.state || company.state === filters.state) &&
    (!filters.status || company.status === filters.status)
  );
}

export function getFilterOptions(companies: Company[]) {
  return {
    states: [...new Set(companies.map((company) => company.state))].sort(),
    statuses: [...new Set(companies.map((company) => company.status))].sort(),
  };
}