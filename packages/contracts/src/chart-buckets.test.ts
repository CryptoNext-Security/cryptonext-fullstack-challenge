import { describe, expect, it } from "vitest";
import { resolveEffectiveChartGranularity } from "./chart-buckets.js";

describe("resolveEffectiveChartGranularity", () => {
  it("keeps day granularity for short ranges", () => {
    const result = resolveEffectiveChartGranularity(
      new Date("2026-04-01T00:00:00.000Z"),
      new Date("2026-04-29T00:00:00.000Z"),
      "day",
    );

    expect(result).toEqual({
      granularity: "day",
      coarsened: false,
      exceedsMaxBuckets: false,
    });
  });

  it("coarsens long day ranges to month", () => {
    const result = resolveEffectiveChartGranularity(
      new Date("2026-01-01T00:00:00.000Z"),
      new Date("2026-06-01T00:00:00.000Z"),
      "day",
    );

    expect(result).toEqual({
      granularity: "month",
      coarsened: true,
      exceedsMaxBuckets: false,
    });
  });

  it("coarsens month ranges beyond the bucket cap to year", () => {
    const result = resolveEffectiveChartGranularity(
      new Date("2016-01-01T00:00:00.000Z"),
      new Date("2026-06-01T00:00:00.000Z"),
      "month",
    );

    expect(result.granularity).toBe("year");
    expect(result.coarsened).toBe(true);
    expect(result.exceedsMaxBuckets).toBe(false);
  });

  it("rejects ranges that still exceed the bucket cap at year granularity", () => {
    const result = resolveEffectiveChartGranularity(
      new Date("1920-01-01T00:00:00.000Z"),
      new Date("2026-06-01T00:00:00.000Z"),
      "year",
    );

    expect(result.exceedsMaxBuckets).toBe(true);
  });
});
