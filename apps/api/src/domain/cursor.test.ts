import { describe, expect, it } from "vitest";
import { decodeCursor, encodeCursor } from "./cursor.js";
import { AppError } from "./errors.js";

describe("cursor", () => {
  it("encodes and decodes a cursor payload", () => {
    const payload = {
      observedAt: "2026-01-01T00:17:00.000Z",
      id: "01900000-0000-0001-0025-000000019919",
    };

    const cursor = encodeCursor(payload);
    expect(decodeCursor(cursor)).toEqual(payload);
  });

  it("throws AppError for invalid cursor", () => {
    expect(() => decodeCursor("not-a-valid-cursor")).toThrow(AppError);
    expect(() =>
      decodeCursor(
        encodeCursor({
          observedAt: "2026-01-01T00:17:00.000Z",
          id: "not-a-uuid",
        }),
      ),
    ).toThrow(AppError);
  });
});
