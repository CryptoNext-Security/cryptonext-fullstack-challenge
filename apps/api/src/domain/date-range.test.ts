import { describe, expect, it } from "vitest";
import {
  normalizeEventFilters,
  startOfUtcDay,
} from "./date-range.js";

describe("date-range", () => {
  it("treats to as inclusive end of UTC day", () => {
    const filters = normalizeEventFilters({
      to: new Date("2026-04-29T00:00:00.000Z"),
    });

    expect(filters.to?.toISOString()).toBe("2026-04-29T23:59:59.999Z");
  });

  it("normalizes from to start of UTC day", () => {
    const filters = normalizeEventFilters({
      from: new Date("2026-04-29T15:30:00.000Z"),
    });

    expect(filters.from?.toISOString()).toBe("2026-04-29T00:00:00.000Z");
    expect(startOfUtcDay(filters.from!)).toEqual(filters.from);
  });
});
