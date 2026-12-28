import Fuse from "fuse.js";
import type { Company, SearchMatch } from "../types/company";

const MAX_QUERY_LENGTH = 300;

function normalizeIdentifier(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function searchCompanies(
  companies: Company[],
  fuse: Fuse<Company>,
  rawQuery: string,
): SearchMatch[] {
  const query = rawQuery
  .normalize("NFKC")
  .trim()
  .replace(/\s+/g, " ");
  if (!query || query.length > MAX_QUERY_LENGTH) return [];

  const normalizedQuery = normalizeIdentifier(query);
  const isIdentifierQuery = /\d/.test(query);

  const directIdentifierMatches =
    isIdentifierQuery && normalizedQuery.length >= 6
      ? companies
          .filter((company) => {
            const number = normalizeIdentifier(company.company_number);
            return (
              number === normalizedQuery ||
              number.startsWith(normalizedQuery)
            );
          })
          .map((company): SearchMatch => ({
            company,
            matchedBy: "company number",
            score:
              normalizeIdentifier(company.company_number) === normalizedQuery
                ? -1
                : 0,
          }))
      : [];

  if (directIdentifierMatches.some((match) => match.score === -1)) {
    return directIdentifierMatches.filter((match) => match.score === -1);
  }
  if (directIdentifierMatches.length > 0) return directIdentifierMatches;

  const normalizeName = (value: string | null | undefined) =>
    (value ?? "").normalize("NFKD").toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
  const normalizedNameQuery = normalizeName(query);
  const exactCurrentNameMatches = companies
    .filter((company) => normalizeName(company.name) === normalizedNameQuery)
    .map((company): SearchMatch => ({ company, matchedBy: "current name", score: -1 }));

  // An exact full-name query should not be diluted by weak fuzzy matches.
  if (exactCurrentNameMatches.length > 0) return exactCurrentNameMatches;

  const exactPreviousNameMatches = companies
    .filter((company) => normalizeName(company.old_name) === normalizedNameQuery)
    .map((company): SearchMatch => ({ company, matchedBy: "previous name", score: -0.5 }));
  if (exactPreviousNameMatches.length > 0) return exactPreviousNameMatches;

  const directIds = new Set(directIdentifierMatches.map((match) => match.company.company_number));
  const fuzzyMatches = fuse.search(query)
    .filter((result) => !directIds.has(result.item.company_number))
    .map((result): SearchMatch => {
      const currentNameMatch = result.matches?.some((match) => match.key === "name");
      const previousNameMatch = result.matches?.some((match) => match.key === "old_name");
      return {
        company: result.item,
        matchedBy: currentNameMatch
          ? "current name"
          : previousNameMatch
            ? "previous name"
            : "similar name",
        score: result.score ?? 1,
        matchedRanges: Object.fromEntries(
          (result.matches ?? []).map((match) => [match.key ?? "", match.indices]),
        ),
      };
    });

  const ranked = [...directIdentifierMatches, ...fuzzyMatches].sort((a, b) => a.score - b.score);
  if (ranked.length === 0) return ranked;
  const bestScore = ranked[0].score;
  // Keep results close to the best hit. A fixed cutoff would drop real typo matches.
  return ranked.filter((match) => match.score <= bestScore + 0.3);
}

export function createCompanyFuse(companies: Company[]): Fuse<Company> {
  return new Fuse(companies, {
    keys: [
      { name: "name", weight: 0.58 },
      { name: "old_name", weight: 0.32 },
    ],
    includeScore: true,
    includeMatches: true,
    threshold: 0.36,
    ignoreLocation: true,
    minMatchCharLength: 2,
    shouldSort: true,
  });
}

export { MAX_QUERY_LENGTH };
