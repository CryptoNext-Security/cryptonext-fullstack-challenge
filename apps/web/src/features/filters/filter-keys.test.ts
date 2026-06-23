import { describe, expect, it } from "vitest";
import { buildFilterKey } from "./filter-keys";

describe("buildFilterKey", () => {
  it("changes when filters change", () => {
    const firstKey = buildFilterKey({
      severity: "critical",
      from: new Date("2026-01-01T00:00:00.000Z"),
    });
    const secondKey = buildFilterKey({
      severity: "warning",
      from: new Date("2026-01-01T00:00:00.000Z"),
    });

    expect(firstKey).not.toEqual(secondKey);
  });
});
