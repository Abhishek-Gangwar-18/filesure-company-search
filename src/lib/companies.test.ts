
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
  
  it("throws an error when required CSV headers are missing", () => {
    const csv = [
      "company_number,name,state,status",
      "U00001DL2020PTC000001,Valid Company,Delhi,Active",
    ].join("\n");

    expect(() => parseCompaniesCsv(csv)).toThrow(
      /Missing required columns/,
    );
  });

  it("throws an error when CSV headers are duplicated", () => {
    const csv = [
      "company_number,name,name,old_name,state,incorporated,status,paid_up_capital_inr",
      "U00001DL2020PTC000001,Valid Company,Duplicate,,Delhi,2020-01-01,Active,100000",
    ].join("\n");

    expect(() => parseCompaniesCsv(csv)).toThrow(
      "Invalid company dataset. Duplicate CSV columns were found.",
    );
  });

  it("skips rows with impossible calendar dates", () => {
    const csv = [
      header,
      "U00001DL2020PTC000001,Valid Company,,Delhi,2020-01-01,Active,100000",
      "U00002MH2020PTC000002,Invalid Date Company,,Mumbai,2023-02-30,Active,200000",
    ].join("\n");

    const result = parseCompaniesCsv(csv);

    expect(result.companies).toHaveLength(1);
    expect(result.skippedRows).toBe(1);
  });

  it.each(["-100000", "100000.50", "abc", "9007199254740992"])(
    "skips records with invalid capital: %s",
    (capital) => {
      const csv = [
        header,
        `U00001DL2020PTC000001,Invalid Capital Company,,Delhi,2020-01-01,Active,${capital}`,
      ].join("\n");

      const result = parseCompaniesCsv(csv);

      expect(result.companies).toHaveLength(0);
      expect(result.skippedRows).toBe(1);
    },
  );

  it("skips records with invalid company registration numbers", () => {
    const csv = [
      header,
      "INVALID123,Invalid Number Company,,Delhi,2020-01-01,Active,100000",
    ].join("\n");

    const result = parseCompaniesCsv(csv);

    expect(result.companies).toHaveLength(0);
    expect(result.skippedRows).toBe(1);
  });

  it("accepts a valid company number regardless of letter casing", () => {
    const csv = [
      header,
      "u00001dl2020ptc000001,Valid Company,,Delhi,2020-01-01,Active,100000",
    ].join("\n");

    const result = parseCompaniesCsv(csv);

    expect(result.companies).toHaveLength(1);
    expect(result.companies[0].company_number).toBe(
      "U00001DL2020PTC000001",
    );
  });

});
