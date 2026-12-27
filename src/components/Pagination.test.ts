import { describe, expect, it } from "vitest";
import { getPaginationItems } from "./Pagination";

describe("getPaginationItems", () => {
  it("shows the first five pages and the last page at the beginning", () => {
    expect(getPaginationItems(1, 30, 2, 1)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 30]);
  });

  it("shows nearby pages with ellipses when in the middle", () => {
    expect(getPaginationItems(15, 30, 2, 1)).toEqual([1, "ellipsis-start", 13, 14, 15, 16, 17, "ellipsis-end", 30]);
  });

  it("keeps the current page visible near the beginning and end", () => {
    expect(getPaginationItems(4, 30, 2, 1)).toEqual([1, 2, 3, 4, 5, 6, "ellipsis-end", 30]);
    expect(getPaginationItems(27, 30, 2, 1)).toEqual([1, "ellipsis-start", 25, 26, 27, 28, 29, 30]);
  });

  it("shows the final five pages and the first page at the end", () => {
    expect(getPaginationItems(30, 30, 2, 1)).toEqual([1, "ellipsis-start", 26, 27, 28, 29, 30]);
  });

  it("shows every page when the page count is small", () => {
    expect(getPaginationItems(2, 5, 2, 1)).toEqual([1, 2, 3, 4, 5]);
  });

  it("returns no items for an empty page range", () => {
    expect(getPaginationItems(1, 0)).toEqual([]);
  });
});
