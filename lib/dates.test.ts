import { describe, expect, it } from "vitest";

import { formatRelativeDay, jakartaDateKey } from "@/lib/dates";

describe("jakartaDateKey", () => {
  it("pergantian hari mengikuti WIB (UTC+7), bukan UTC", () => {
    expect(jakartaDateKey(new Date("2026-12-23T16:59:59Z"))).toBe("2026-12-23");
    expect(jakartaDateKey(new Date("2026-12-23T17:00:00Z"))).toBe("2026-12-24");
  });
});

describe("formatRelativeDay", () => {
  const now = new Date("2026-12-23T05:00:00Z");
  it("hari ini / kemarin / tanggal", () => {
    expect(formatRelativeDay(new Date("2026-12-23T01:00:00Z"), now)).toBe("Hari ini");
    expect(formatRelativeDay(new Date("2026-12-22T01:00:00Z"), now)).toBe("Kemarin");
    expect(formatRelativeDay(new Date("2026-12-17T01:00:00Z"), now)).toBe("17 Des");
    expect(formatRelativeDay(new Date("2025-12-17T01:00:00Z"), now)).toBe("17 Des 2025");
  });
});
