
import Fuse from "fuse.js";
import type { Company, SearchMatch } from "../types/company";

const MAX_QUERY_LENGTH = 300;
const MIN_IDENTIFIER_QUERY_LENGTH = 5;
const MIN_FUZZY_QUERY_LENGTH = 4;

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

  if (!query||query.length > MAX_QUERY_LENGTH||!/[a-z0-9]/i.test(query)) {return [];}

  const normalizedQuery = normalizeIdentifier(query);
  const isIdentifierQuery = /\d/.test(query);

  // Search company registration numbers by exact match,
  // prefix, or substring.
  const directIdentifierMatches =
    isIdentifierQuery &&
    normalizedQuery.length >= MIN_IDENTIFIER_QUERY_LENGTH
      ? companies
          .filter((company) => {
            const number = normalizeIdentifier(company.company_number);
            return number.includes(normalizedQuery);
          })
          .map((company): SearchMatch => {
            const number = normalizeIdentifier(company.company_number);

            return {
              company,
              matchedBy: "company number",
              score:
                number === normalizedQuery
                  ? -1
                  : number.startsWith(normalizedQuery)
                    ? 0
                    : 0.1,
            };
          })
          .sort((a, b) => a.score - b.score)
      : [];

  // Exact registration-number matches take precedence.
  const exactIdentifierMatches = directIdentifierMatches.filter(
    (match) => match.score === -1,
  );

  if (exactIdentifierMatches.length > 0) {
    return exactIdentifierMatches;
  }

  if (directIdentifierMatches.length > 0) {
    return directIdentifierMatches;
  }

  const normalizeName = (value: string | null | undefined) =>
    (value ?? "")
      .normalize("NFKD")
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]/g, "");

  const normalizedNameQuery = normalizeName(query);

  // Collect exact current-name and previous-name matches together.
  // Current-name matches take precedence if both fields match
  // for the same company.
  const exactMatches = new Map<string, SearchMatch>();

  for (const company of companies) {
    if (normalizeName(company.name) === normalizedNameQuery) {
      exactMatches.set(company.company_number, {
        company,
        matchedBy: "current name",
        score: -1,
      });
    }
  }

  for (const company of companies) {
    if (
      normalizeName(company.old_name) === normalizedNameQuery &&
      !exactMatches.has(company.company_number)
    ) {
      exactMatches.set(company.company_number, {
        company,
        matchedBy: "previous name",
        score: -0.5,
      });
    }
  }

  // Return all exact matches without adding weak fuzzy results.
  if (exactMatches.size > 0) {
    return [...exactMatches.values()];
  }

  // Fuzzy matching is unreliable below four characters: "abc" pulls back
  // dozens of unrelated companies. Require a plain substring hit instead.
  if (normalizedNameQuery.length < MIN_FUZZY_QUERY_LENGTH) {
    if (normalizedNameQuery.length < 2) return [];

    const shortMatches: SearchMatch[] = [];

    for (const company of companies) {
      if (normalizeName(company.name).includes(normalizedNameQuery)) {
        shortMatches.push({ company, matchedBy: "current name", score: 0 });
      } else if (normalizeName(company.old_name).includes(normalizedNameQuery)) {
        shortMatches.push({ company, matchedBy: "previous name", score: 0.1 });
      }
    }

    return shortMatches;
  }

  const fuzzyMatches = fuse
    .search(query)
    .filter((result) => {
      const companyNumberMatch = result.matches?.some(
        (match) => match.key === "company_number",
      );

      return (
        !companyNumberMatch ||
        (isIdentifierQuery &&
          normalizedQuery.length >= MIN_IDENTIFIER_QUERY_LENGTH)
      );
    })
    .map((result): SearchMatch => {
      const companyNumberMatch = result.matches?.some(
        (match) => match.key === "company_number",
      );

      const currentNameMatch = result.matches?.some(
        (match) => match.key === "name",
      );

      const previousNameMatch = result.matches?.some(
        (match) => match.key === "old_name",
      );

      return {
        company: result.item,
        matchedBy: companyNumberMatch
          ? "company number"
          : currentNameMatch
            ? "current name"
            : previousNameMatch
              ? "previous name"
              : "similar name",
        score: result.score ?? 1,
        matchedRanges: Object.fromEntries(
          (result.matches ?? []).map((match) => [
            match.key ?? "",
            match.indices,
          ]),
        ),
      };
    });

  const ranked = fuzzyMatches.sort((a, b) => a.score - b.score);

  if (ranked.length === 0) return ranked;

  const bestScore = ranked[0].score;

  // Keep results close to the best hit.
  // Existing fuzzy-ranking behaviour intentionally preserved.
  return ranked.filter((match) => match.score <= bestScore + 0.3);
}

export function createCompanyFuse(companies: Company[]): Fuse<Company> {
  return new Fuse(companies, {
    keys: [
      { name: "name", weight: 0.58 },
      { name: "old_name", weight: 0.32 },
      { name: "company_number", weight: 0.45 },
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
