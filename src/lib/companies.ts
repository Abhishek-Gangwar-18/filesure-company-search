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
  __parsed_extra?: string[];
};

const VALID_STATUSES = new Set<CompanyStatus>([
  "Active",
  "Amalgamated",
  "Strike Off",
  "Under Liquidation",
]);

export interface CompanyLoadResult {
  companies: Company[];
  skippedRows: number;
}

export async function loadCompanies(
  signal?: AbortSignal,
): Promise<CompanyLoadResult> {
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

  // Rows with the wrong number of fields can be skipped safely.
  const fieldMismatchRows = new Set(
    parsed.errors
      .filter((error) => error.type === "FieldMismatch")
      .map((error) => error.row),
  );

  // Any other CSV error means the file itself cannot be trusted.
  const fatalError = parsed.errors.find((error) => error.type !== "FieldMismatch");
  if (fatalError) {
    throw new Error(`The company dataset could not be read: ${fatalError.message}`);
  }

  const companies: Company[] = [];
  const identifiers = new Set<string>();
  let skippedRows = fieldMismatchRows.size;

  parsed.data.forEach((row, index) => {
    // Skip rows with missing or extra CSV fields.
    if (fieldMismatchRows.has(index) || row.__parsed_extra?.length) {
      if (!fieldMismatchRows.has(index)) skippedRows++;
      return;
    }

    const status = (row.status ?? "").trim() as CompanyStatus;
    const capitalRaw = row.paid_up_capital_inr?.trim() ?? "";
    const capital = Number(capitalRaw);
    const companyNumber = row.company_number?.trim() ?? "";

    if (
      !companyNumber ||
      !row.name?.trim() ||
      !row.state?.trim() ||
      !row.incorporated?.trim() ||
      !VALID_STATUSES.has(status) ||
      !capitalRaw ||
      !Number.isFinite(capital) ||
      identifiers.has(companyNumber)
    ) {
      skippedRows++;
      return;
    }

    identifiers.add(companyNumber);

    companies.push({
      company_number: companyNumber,
      name: row.name.trim(),
      old_name: row.old_name?.trim() || null,
      state: row.state.trim(),
      incorporated: row.incorporated.trim(),
      status,
      paid_up_capital_inr: capital,
    });
  });

  return { companies, skippedRows };
}
