import { describe, expect, it } from "vitest";
import { resolveDashboardFilters } from "./filter-params";
import {
  DEFAULT_DASHBOARD_FROM,
  DEFAULT_DASHBOARD_TO,
} from "./dashboard-defaults";

describe("resolveDashboardFilters", () => {
  it("returns ignored params for invalid enum values", () => {
    const result = resolveDashboardFilters({
      assetType: "invalid",
      algorithm: null,
      severity: "foo",
      from: DEFAULT_DASHBOARD_FROM,
      to: DEFAULT_DASHBOARD_TO,
      cursor: null,
    });

    expect(result.filters.assetType).toBeUndefined();
    expect(result.ignoredParams).toEqual(["assetType", "severity"]);
    expect(result.filters.from).toBeInstanceOf(Date);
    expect(result.filters.to).toBeInstanceOf(Date);
  });

  it("falls back to seed defaults for invalid dates", () => {
    const result = resolveDashboardFilters({
      assetType: null,
      algorithm: null,
      severity: null,
      from: "not-a-date",
      to: "2026-13-40",
      cursor: null,
    });

    expect(result.ignoredParams).toEqual(["from", "to"]);
    expect(result.activePeriod).toEqual({
      from: DEFAULT_DASHBOARD_FROM,
      to: DEFAULT_DASHBOARD_TO,
    });
  });

  it("reports an error when from is after to", () => {
    const result = resolveDashboardFilters({
      assetType: null,
      algorithm: null,
      severity: null,
      from: "2026-04-29",
      to: "2026-01-01",
      cursor: null,
    });

    expect(result.filterErrors).toContain(
      "`from` must be before or equal to `to`",
    );
  });
});
