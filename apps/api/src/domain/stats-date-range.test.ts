import { describe, expect, it } from "vitest";
import { AppError } from "./errors.js";
import {
  resolveStatsQuery,
  resolveStatsResponseRange,
} from "./stats-date-range.js";

describe("resolveStatsQuery", () => {
  it("defaults to the seed date range when dates are omitted", () => {
    const { filters, granularity } = resolveStatsQuery({ granularity: "month" });

    expect(granularity).toBe("month");
    expect(filters.from).toBeDefined();
    expect(filters.to).toBeDefined();
    expect(filters.from!.getTime()).toBeLessThanOrEqual(filters.to!.getTime());
  });

  it("coarsens day granularity when the range is too wide", () => {
    const { granularity } = resolveStatsQuery({
      granularity: "day",
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-06-01T00:00:00.000Z"),
    });

    expect(granularity).toBe("month");
  });

  it("accepts the full seed range in month granularity", () => {
    const { granularity } = resolveStatsQuery({
      granularity: "month",
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-04-29T00:00:00.000Z"),
    });

    expect(granularity).toBe("month");
  });

  it("rejects ranges that exceed the bucket cap after coarsening", () => {
    expect(() =>
      resolveStatsQuery({
        granularity: "year",
        from: new Date("1920-01-01T00:00:00.000Z"),
        to: new Date("2026-06-01T00:00:00.000Z"),
      }),
    ).toThrow(AppError);
  });
});

describe("resolveStatsResponseRange", () => {
  it("returns the requested filter window when data is empty", () => {
    const range = resolveStatsResponseRange(
      {
        from: new Date("2026-04-01T00:00:00.000Z"),
        to: new Date("2026-04-29T00:00:00.000Z"),
      },
      "day",
      [],
    );

    expect(range).toEqual({
      from: "2026-04-01",
      to: "2026-04-29",
    });
  });
});
