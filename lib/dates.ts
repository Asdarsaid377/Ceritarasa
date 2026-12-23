// Tanggal kalender bisnis = zona Asia/Jakarta (bonus harian, tampilan riwayat)
const TIME_ZONE = "Asia/Jakarta";

const keyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const shortFormat = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, day: "numeric", month: "short" });
const longFormat = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric" });

// "YYYY-MM-DD" di Asia/Jakarta, mis. ref ledger bonus harian
export function jakartaDateKey(date: Date): string {
  return keyFormat.format(date);
}

// "Hari ini", "Kemarin", "17 Des", atau "17 Des 2025" (tahun lain)
export function formatRelativeDay(date: Date, now: Date = new Date()): string {
  const key = jakartaDateKey(date);
  if (key === jakartaDateKey(now)) return "Hari ini";
  if (key === jakartaDateKey(new Date(now.getTime() - 24 * 60 * 60 * 1000))) return "Kemarin";
  const sameYear = key.slice(0, 4) === jakartaDateKey(now).slice(0, 4);
  return (sameYear ? shortFormat : longFormat).format(date).replace(/\./g, "");
}
