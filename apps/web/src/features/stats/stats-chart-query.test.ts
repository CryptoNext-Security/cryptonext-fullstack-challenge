import { describe, expect, it } from "vitest";
import { buildStatsChartQuery } from "./stats-chart-query";

describe("buildStatsChartQuery", () => {
  const baseFilters = {
    from: new Date("2026-01-01T00:00:00.000Z"),
    to: new Date("2026-04-29T00:00:00.000Z"),
  };

  it("uses month granularity by default", () => {
    const result = buildStatsChartQuery(baseFilters, "month", false);

    expect(result.query.granularity).toBe("month");
    expect(result.chartBucketError).toBeNull();
  });

  it("coarsens day granularity when the range is too wide", () => {
    const result = buildStatsChartQuery(
      {
        from: new Date("2026-01-01T00:00:00.000Z"),
        to: new Date("2026-06-01T00:00:00.000Z"),
      },
      "day",
      false,
    );

    expect(result.query.granularity).toBe("month");
    expect(result.chartGranularityCoarsened).toBe(true);
  });

  it("returns a bucket error when the range cannot be coarsened further", () => {
    const result = buildStatsChartQuery(
      {
        from: new Date("1920-01-01T00:00:00.000Z"),
        to: new Date("2026-06-01T00:00:00.000Z"),
      },
      "year",
      false,
    );

    expect(result.chartBucketError).toContain("90 buckets");
  });
});
