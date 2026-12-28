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

const EXPECTED_HEADERS = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
] as const;

const VALID_STATUSES = new Set<CompanyStatus>([
  "Active",
  "Amalgamated",
  "Strike Off",
  "Under Liquidation",
]);

const COMPANY_NUMBER_REGEX =
  /^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/i;

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isValidCapital(value: string): boolean {
  if (!/^\d+$/.test(value)) {
    return false;
  }

  const capital = Number(value);

  return Number.isSafeInteger(capital) && capital >= 0;
}

export interface CompanyLoadResult {
  companies: Company[];
  skippedRows: number;
}

export function parseCompaniesCsv(csv: string): CompanyLoadResult {
  const parsed = Papa.parse<CsvRow>(csv, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
    transform: (value) => value.trim(),
  });

  const duplicateHeaderError = parsed.errors.find((error) => {
    const errorCode: string = error.code;

    return errorCode === "DuplicateHeaders";
  });

  if (duplicateHeaderError || parsed.meta.renamedHeaders) {
    throw new Error(
      "Invalid company dataset. Duplicate CSV columns were found.",
    );
  }

  const headers = parsed.meta.fields ?? [];

  // Validate the CSV structure before processing any records.
  const missingHeaders = EXPECTED_HEADERS.filter(
    (header) => !headers.includes(header),
  );

  if (missingHeaders.length > 0) {
    throw new Error(
      `Invalid company dataset. Missing required columns: ${missingHeaders.join(", ")}`,
    );
  }

  const duplicateHeaders = headers.filter(
    (header, index) => headers.indexOf(header) !== index,
  );

  if (duplicateHeaders.length > 0) {
    throw new Error(
      `Invalid company dataset. Duplicate columns found: ${[
        ...new Set(duplicateHeaders),
      ].join(", ")}`,
    );
  }

  // Skip rows PapaParse can identify as malformed.
  const malformedRows = new Set<number>();

  for (const error of parsed.errors) {
    if (
      typeof error.row === "number" &&
      Number.isInteger(error.row)
    ) {
      malformedRows.add(error.row);
    } else {
      throw new Error(
        `The company dataset could not be read safely: ${error.message}`,
      );
    }
  }

  const companies: Company[] = [];
  const identifiers = new Set<string>();

  let skippedRows = malformedRows.size;

  parsed.data.forEach((row, index) => {
    // Skip rows with CSV parsing errors or extra fields.
    if (malformedRows.has(index) || row.__parsed_extra?.length) {
      if (!malformedRows.has(index)) {
        skippedRows++;
      }

      return;
    }

    const companyNumber = (row.company_number ?? "")
      .trim()
      .toUpperCase();

    const name = row.name?.trim() ?? "";
    const oldName = row.old_name?.trim() || null;
    const state = row.state?.trim() ?? "";
    const incorporated = row.incorporated?.trim() ?? "";

    const status = (row.status ?? "").trim() as CompanyStatus;

    const capitalRaw = row.paid_up_capital_inr?.trim() ?? "";

    if (
      !COMPANY_NUMBER_REGEX.test(companyNumber) ||
      !name ||
      !state ||
      !isValidDate(incorporated) ||
      !VALID_STATUSES.has(status) ||
      !isValidCapital(capitalRaw) ||
      identifiers.has(companyNumber)
    ) {
      skippedRows++;
      return;
    }

    const capital = Number(capitalRaw);

    identifiers.add(companyNumber);

    companies.push({
      company_number: companyNumber,
      name,
      old_name: oldName,
      state,
      incorporated,
      status,
      paid_up_capital_inr: capital,
    });
  });

  return {
    companies,
    skippedRows,
  };
}

export async function loadCompanies(
  signal?: AbortSignal,
): Promise<CompanyLoadResult> {
  const response = await fetch(
    `${import.meta.env.BASE_URL}data/companies.csv`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(
      `Unable to load company records (${response.status}).`,
    );
  }

  const csv = await response.text();

  return parseCompaniesCsv(csv);
}
