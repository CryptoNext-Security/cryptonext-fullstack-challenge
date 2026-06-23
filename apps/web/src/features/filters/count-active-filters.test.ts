import { describe, expect, it } from "vitest";
import { countActiveFilters } from "./count-active-filters";

describe("countActiveFilters", () => {
  it("counts only non-default filter params", () => {
    expect(
      countActiveFilters({
        assetType: "certificate",
        algorithm: null,
        severity: "critical",
        from: "2026-01-01",
        to: null,
      }),
    ).toBe(2);
  });

  it("returns zero when only defaults are set", () => {
    expect(
      countActiveFilters({
        from: "2026-01-01",
        to: "2026-04-29",
        granularity: "month",
      }),
    ).toBe(0);
  });

  it("does not count default month granularity as active", () => {
    expect(countActiveFilters({ granularity: "month" })).toBe(0);
  });
});
