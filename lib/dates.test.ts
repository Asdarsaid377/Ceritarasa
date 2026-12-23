import { describe, expect, it } from "vitest";

import { addDays, formatDate, formatDateKey, formatDateTime, formatRelativeDay, formatRelativeTime, jakartaDateKey, resolveDateRange } from "@/lib/dates";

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

describe("resolveDateRange", () => {
  // 23 Des 2026 pukul 01.00 WIB = 22 Des 18.00 UTC → "hari ini" tetap 23 Des
  const now = new Date("2026-12-22T18:00:00Z");

  it("7 hari = hari ini + 6 hari sebelumnya, batas WIB", () => {
    const range = resolveDateRange({ rentang: "7" }, now);
    expect([range.key, range.from, range.to]).toEqual(["7", "2026-12-17", "2026-12-23"]);
    expect(range.start.toISOString()).toBe("2026-12-16T17:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-12-23T17:00:00.000Z");
  });

  it("default & nilai tidak dikenal → 30 hari", () => {
    expect(resolveDateRange({}, now).from).toBe("2026-11-24");
    expect(resolveDateRange({ rentang: "x" }, now).key).toBe("30");
  });

  it("kustom: inklusif, ditukar bila terbalik, tanggal tidak sah diganti default", () => {
    const range = resolveDateRange({ rentang: "kustom", dari: "2026-12-15", sampai: "2026-12-01" }, now);
    expect([range.from, range.to]).toEqual(["2026-12-01", "2026-12-15"]);
    expect(range.end.toISOString()).toBe("2026-12-15T17:00:00.000Z");
    const invalid = resolveDateRange({ rentang: "kustom", dari: "2026-02-30", sampai: "abc" }, now);
    expect([invalid.from, invalid.to]).toEqual(["2026-11-24", "2026-12-23"]);
  });

  it("addDays melewati bulan & tahun", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("formatDate", () => {
  it("tanggal Asia/Jakarta dengan bulan singkat", () => {
    expect(formatDate(new Date("2026-12-01T03:00:00Z"))).toBe("1 Des 2026");
    // 31 Des 20:00 UTC = 1 Jan 03:00 WIB
    expect(formatDate(new Date("2026-12-31T20:00:00Z"))).toBe("1 Jan 2027");
  });
});

describe("formatDateTime", () => {
  const now = new Date("2026-12-23T12:00:00+07:00");
  it("jam WIB dengan titik, tahun disebut bila berbeda", () => {
    expect(formatDateTime(new Date("2026-12-23T10:41:00Z"), now)).toBe("23 Des, 17.41");
    expect(formatDateTime(new Date("2026-12-22T17:05:00Z"), now)).toBe("23 Des, 00.05");
    expect(formatDateTime(new Date("2025-12-23T01:00:00Z"), now)).toBe("23 Des 2025, 08.00");
  });
});

describe("formatDateKey", () => {
  it("kunci tanggal → tanggal pendek", () => {
    expect(formatDateKey("2026-12-23")).toBe("23 Des");
  });
});

