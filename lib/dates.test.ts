import { describe, expect, it } from "vitest";

import { formatRelativeDay, formatRelativeTime, jakartaDateKey } from "@/lib/dates";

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

describe("formatRelativeTime", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const MIN = 60_000;
  const DAY = 24 * 60 * MIN;

  it("contoh desain", () => {
    expect(formatRelativeTime(ago(10_000), now)).toBe("Baru saja");
    expect(formatRelativeTime(ago(2 * DAY), now)).toBe("2 hari lalu");
    expect(formatRelativeTime(ago(5 * DAY), now)).toBe("5 hari lalu");
    expect(formatRelativeTime(ago(7 * DAY), now)).toBe("1 minggu lalu");
    expect(formatRelativeTime(ago(15 * DAY), now)).toBe("2 minggu lalu");
  });

  it("menit, jam, bulan, tahun; waktu di masa depan = baru saja", () => {
    expect(formatRelativeTime(ago(5 * MIN), now)).toBe("5 menit lalu");
    expect(formatRelativeTime(ago(3 * 60 * MIN), now)).toBe("3 jam lalu");
    expect(formatRelativeTime(ago(65 * DAY), now)).toBe("2 bulan lalu");
    expect(formatRelativeTime(ago(400 * DAY), now)).toBe("1 tahun lalu");
    expect(formatRelativeTime(new Date(now.getTime() + MIN), now)).toBe("Baru saja");
  });
});
