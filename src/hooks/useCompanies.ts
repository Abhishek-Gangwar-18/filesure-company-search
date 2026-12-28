import { useEffect, useMemo, useState } from "react";
import type { Company } from "../types/company";
import { loadCompanies } from "../lib/companies";
import { createCompanyFuse } from "../lib/search";

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [skippedRows, setSkippedRows] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    loadCompanies(controller.signal)
      .then(({ companies: loaded, skippedRows: skipped }) => {
        setCompanies(loaded);
        setSkippedRows(skipped);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Something went wrong loading company records.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const fuse = useMemo(() => createCompanyFuse(companies), [companies]);

  return { companies, fuse, loading, error, skippedRows };
}
