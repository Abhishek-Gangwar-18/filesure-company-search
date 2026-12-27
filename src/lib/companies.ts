import Papa from "papaparse";
import type { Company, CompanyStatus } from "../types/company";

type CsvRow = {
  company_number?: string;
  name?: string;
  old_name?: string;
  state?: string;
  incorporated?: string;
  status?: string;
  paid_up_capital_inr?: string;
};

const VALID_STATUSES = new Set<CompanyStatus>([
  "Active",
  "Amalgamated",
  "Strike Off",
  "Under Liquidation",
]);

export async function loadCompanies(signal?: AbortSignal): Promise<Company[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/companies.csv`, { signal });
  if (!response.ok) {
    throw new Error(`Unable to load company records (${response.status}).`);
  }

  const csv = await response.text();
  const parsed = Papa.parse<CsvRow>(csv, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0) {
    throw new Error(`The company dataset could not be read: ${parsed.errors[0].message}`);
  }

  const companies = parsed.data.map((row, index): Company => {
    const status = (row.status ?? "").trim() as CompanyStatus;
    const capital = Number(row.paid_up_capital_inr);

    if (
      !row.company_number?.trim() ||
      !row.name?.trim() ||
      !row.state?.trim() ||
      !row.incorporated?.trim() ||
      !VALID_STATUSES.has(status) ||
      !Number.isFinite(capital)
    ) {
      throw new Error(`Invalid company record at CSV row ${index + 2}.`);
    }

    return {
      company_number: row.company_number.trim(),
      name: row.name.trim(),
      old_name: row.old_name?.trim() || null,
      state: row.state.trim(),
      incorporated: row.incorporated.trim(),
      status,
      paid_up_capital_inr: capital,
    };
  });

  const identifiers = new Set(companies.map((company) => company.company_number));
  if (identifiers.size !== companies.length) {
    throw new Error("The dataset contains duplicate company registration numbers.");
  }

  return companies;
}