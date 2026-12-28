
import { describe, expect, it } from "vitest";
import { parseCompaniesCsv } from "./companies";

const header =
  "company_number,name,old_name,state,incorporated,status,paid_up_capital_inr";

describe("company CSV parsing", () => {
  it("skips a row with extra CSV fields and keeps valid rows", () => {
    const csv = [
      header,
      "U00001DL2020PTC000001,Valid Company,,Delhi,2020-01-01,Active,100000",
      "U00002MH2020PTC000002,Bad Company,,Mumbai,2020-02-01,Active,200000,EXTRA",
      "U00003KA2021PTC000003,Another Company,,Karnataka,2021-03-01,Active,300000",
    ].join("\n");

    const result = parseCompaniesCsv(csv);

    expect(result.companies).toHaveLength(2);
    expect(result.skippedRows).toBe(1);
    expect(result.companies.map((company) => company.name)).toEqual([
      "Valid Company",
      "Another Company",
    ]);
  });

  it("skips rows with invalid required fields", () => {
    const csv = [
      header,
      "U00001DL2020PTC000001,Valid Company,,Delhi,2020-01-01,Active,100000",
      "U00002MH2020PTC000002,,,Mumbai,2020-02-01,Active,200000",
    ].join("\n");

    const result = parseCompaniesCsv(csv);

    expect(result.companies).toHaveLength(1);
    expect(result.skippedRows).toBe(1);
  });

  it("skips duplicate company numbers", () => {
    const csv = [
      header,
      "U00001DL2020PTC000001,First Company,,Delhi,2020-01-01,Active,100000",
      "U00001DL2020PTC000001,Duplicate Company,,Delhi,2020-01-01,Active,200000",
    ].join("\n");

    const result = parseCompaniesCsv(csv);

    expect(result.companies).toHaveLength(1);
    expect(result.skippedRows).toBe(1);
  });

  it("returns an empty result for a header-only CSV", () => {
    const result = parseCompaniesCsv(header);

    expect(result.companies).toHaveLength(0);
    expect(result.skippedRows).toBe(0);
  });
});
