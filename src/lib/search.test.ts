import { describe, expect, it } from "vitest";
import { createCompanyFuse, searchCompanies } from "./search";
import type { Company } from "../types/company";

const companies: Company[] = [
  {
    company_number: "U00001DL2020PTC000001",
    name: "Northstar Legal Private Limited",
    old_name: "Old North Star Services",
    state: "Delhi",
    incorporated: "2020-01-01",
    status: "Active",
    paid_up_capital_inr: 100000,
  },
  {
    company_number: "U00002MH2020PTC000002",
    name: "Northstar Advisory Limited",
    old_name: null,
    state: "Maharashtra",
    incorporated: "2020-02-01",
    status: "Strike Off",
    paid_up_capital_inr: 200000,
  },
];

describe("company search", () => {
  const fuse = createCompanyFuse(companies);

  it("finds an exact company registration number", () => {
    const results = searchCompanies(companies, fuse, "U00001DL2020PTC000001");
    expect(results[0]?.company.company_number).toBe("U00001DL2020PTC000001");
    expect(results[0]?.matchedBy).toBe("company number");
  });

  it("finds a partial registration number", () => {
    const results = searchCompanies(companies, fuse, "U00001DL");
    expect(results[0]?.company.company_number).toBe("U00001DL2020PTC000001");
  });

  it("searches previous company names", () => {
    const results = searchCompanies(companies, fuse, "Old North Star Services");
    expect(results[0]?.company.company_number).toBe("U00001DL2020PTC000001");
  });


  it("returns all exact current-name records without weak fuzzy noise", () => {
    const exactName = "Chandika Textiles Private Limited";
    const duplicateNameCompanies: Company[] = [
      {
        company_number: "U63241UP2023PTC100000",
        name: exactName,
        old_name: null,
        state: "Uttar Pradesh",
        incorporated: "2023-07-22",
        status: "Strike Off",
        paid_up_capital_inr: 14200000,
      },
      {
        company_number: "U64234WB1998PTC181515",
        name: exactName,
        old_name: null,
        state: "West Bengal",
        incorporated: "1998-01-04",
        status: "Active",
        paid_up_capital_inr: 4200000,
      },
      {
        company_number: "U48131KA2018PTC181652",
        name: exactName,
        old_name: null,
        state: "Karnataka",
        incorporated: "2018-11-04",
        status: "Active",
        paid_up_capital_inr: 45300000,
      },
      {
        company_number: "U99999DL2020PTC999999",
        name: "Chandika Textile Trading Private Limited",
        old_name: null,
        state: "Delhi",
        incorporated: "2020-01-01",
        status: "Active",
        paid_up_capital_inr: 100000,
      },
    ];
    const exactFuse = createCompanyFuse(duplicateNameCompanies);
    const results = searchCompanies(duplicateNameCompanies, exactFuse, exactName);

    expect(results).toHaveLength(3);
    expect(results.every((result) => result.matchedBy === "current name")).toBe(true);
  });

  it("still uses fuzzy search when the full name is misspelled", () => {
    const results = searchCompanies(companies, fuse, "Northstar Legel Private Limited");
    expect(results[0]?.company.company_number).toBe("U00001DL2020PTC000001");
  });

  it("returns no results for an empty query", () => {
    expect(searchCompanies(companies, fuse, " ")).toHaveLength(0);
  });


  it("treats repeated whitespace the same as normal whitespace", () => {
    const normalResults = searchCompanies(
      companies,
      fuse,
      "Northstar Legal Private Limited",
    );

    const spacedResults = searchCompanies(
      companies,
      fuse,
      "  Northstar    Legal   Private Limited  ",
    );

    expect(spacedResults.map((result) => result.company.company_number))
      .toEqual(normalResults.map((result) => result.company.company_number));
  });

  it.each(["ptc", "plc", "2023"])(
    "does not search company-number fragments for the query %s",
    (query) => {
      const results = searchCompanies(companies, fuse, query);

      expect(results).toHaveLength(0);
    },
  );

  it("guards against excessively long queries", () => {
    expect(searchCompanies(companies, fuse, "x".repeat(301))).toHaveLength(0);
  });
  
  it("finds a company using a substring of its registration number", () => {
    const results = searchCompanies(
      companies,
      fuse,
      "2020PTC000001",
    );

    expect(results).toHaveLength(1);
    expect(results[0].company.company_number).toBe(
      "U00001DL2020PTC000001",
    );
    expect(results[0].matchedBy).toBe("company number");
  });

  it("finds a company using the ending digits of its registration number", () => {
    const results = searchCompanies(
      companies,
      fuse,
      "000001",
    );

    expect(results).toHaveLength(1);
    expect(results[0].company.company_number).toBe(
      "U00001DL2020PTC000001",
    );
  });

  it("prioritizes exact registration-number matches over partial matches", () => {
    const exactCompany: Company = {
      ...companies[0],
      company_number: "U00001DL2020PTC000001",
    };

    const partialCompany: Company = {
      ...companies[1],
      company_number: "U00001DL2020PTC00000199",
    };

    const testCompanies = [partialCompany, exactCompany];
    const testFuse = createCompanyFuse(testCompanies);

    const results = searchCompanies(
      testCompanies,
      testFuse,
      "U00001DL2020PTC000001",
    );

    expect(results).toHaveLength(1);
    expect(results[0].company).toEqual(exactCompany);
  });

  it("returns exact current-name and previous-name matches together", () => {
    const sharedName = "Northstar Legal Private Limited";

    const testCompanies: Company[] = [
      {
        ...companies[0],
        name: "Different Current Company",
        old_name: sharedName,
      },
      {
        ...companies[1],
        name: sharedName,
        old_name: null,
      },
    ];

    const testFuse = createCompanyFuse(testCompanies);

    const results = searchCompanies(
      testCompanies,
      testFuse,
      sharedName,
    );

    expect(results).toHaveLength(2);

    expect(results.map((result) => result.matchedBy)).toEqual([
      "current name",
      "previous name",
    ]);
  });

  it("does not return the same company twice when both names match", () => {
    const sharedName = "Northstar Legal Private Limited";

    const testCompanies: Company[] = [
      {
        ...companies[0],
        name: sharedName,
        old_name: sharedName,
      },
    ];

    const testFuse = createCompanyFuse(testCompanies);

    const results = searchCompanies(
      testCompanies,
      testFuse,
      sharedName,
    );

    expect(results).toHaveLength(1);
    expect(results[0].matchedBy).toBe("current name");
  });

  it("finds a company when its registration number has a one-character typo", () => {
    const results = searchCompanies(
      companies,
      fuse,
      "U00001DL2020PTC00000I",
    );

    expect(
      results.some(
        (result) =>
          result.company.company_number === "U00001DL2020PTC000001",
      ),
    ).toBe(true);

    expect(results[0]?.matchedBy).toBe("company number");
  });

  it("finds a company when registration number characters are transposed", () => {
    const results = searchCompanies(
      companies,
      fuse,
      "U00001DL2020PTC000010",
    );

    expect(
      results.some(
        (result) =>
          result.company.company_number === "U00001DL2020PTC000001",
      ),
    ).toBe(true);
  });

  it("finds registration numbers regardless of letter case", () => {
    const results = searchCompanies(
      companies,
      fuse,
      "u00001dl2020ptc000001",
    );

    expect(results[0]?.company.company_number).toBe(
      "U00001DL2020PTC000001",
    );
  });

  it("finds a company using its previous name with a typo", () => {
    const results = searchCompanies(
      companies,
      fuse,
      "Old North Star Servics",
    );

    expect(
      results.some(
        (result) =>
          result.company.company_number === "U00001DL2020PTC000001",
      ),
    ).toBe(true);
  });

  it("rejects punctuation-only queries", () => {
    expect(searchCompanies(companies, fuse, "!!!!!!!!")).toHaveLength(0);
  });

  it("handles Unicode compatibility characters when checking query length", () => {
    const query = "ﬃ".repeat(101);

    expect(searchCompanies(companies, fuse, query)).toHaveLength(0);
  });

});
