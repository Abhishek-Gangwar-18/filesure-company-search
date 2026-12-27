import { describe, expect, it } from "vitest";
import { filterMatches } from "./filters";
import type { SearchMatch } from "../types/company";

const rows: SearchMatch[] = [
  {
    company: {
      company_number: "U00001DL2020PTC000001",
      name: "Northstar Legal Private Limited",
      old_name: null,
      state: "Delhi",
      incorporated: "2020-01-01",
      status: "Active",
      paid_up_capital_inr: 100000,
    },
    matchedBy: "current name",
    score: 0,
  },
  {
    company: {
      company_number: "U00002MH2020PTC000002",
      name: "Northstar Advisory Limited",
      old_name: null,
      state: "Maharashtra",
      incorporated: "2020-02-01",
      status: "Strike Off",
      paid_up_capital_inr: 200000,
    },
    matchedBy: "current name",
    score: 0.1,
  },
];

describe("filterMatches", () => {
  it("combines state and status filters", () => {
    expect(filterMatches(rows, { state: "Delhi", status: "Active" })).toHaveLength(1);
  });

  it("returns all matches when filters are empty", () => {
    expect(filterMatches(rows, { state: "", status: "" })).toHaveLength(2);
  });

  it("returns no records when no company satisfies the filters", () => {
    expect(filterMatches(rows, { state: "Delhi", status: "Strike Off" })).toHaveLength(0);
  });
});