export type CompanyStatus =
  | "Active"
  | "Amalgamated"
  | "Strike Off"
  | "Under Liquidation";

export interface Company {
  company_number: string;
  name: string;
  old_name: string | null;
  state: string;
  incorporated: string;
  status: CompanyStatus;
  paid_up_capital_inr: number;
}

export type SearchMatch = {
  company: Company;
  matchedBy: "company number" | "current name" | "previous name" | "similar name" | "all records";
  score: number;
  matchedRanges?: Record<string, readonly [number, number][]>;
};