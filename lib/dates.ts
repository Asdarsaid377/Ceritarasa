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

// Tanggal lengkap, mis. "1 Des 2026" (tanggal terbit bab di dashboard)
export function formatDate(date: Date): string {
  return longFormat.format(date).replace(/\./g, "");
}

const timeFormat = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

// Tanggal + jam WIB untuk tabel transaksi, mis. "23 Des, 17.41" (tahun lain: "23 Des 2025, 17.41")
export function formatDateTime(date: Date, now: Date = new Date()): string {
  const sameYear = jakartaDateKey(date).slice(0, 4) === jakartaDateKey(now).slice(0, 4);
  const day = (sameYear ? shortFormat : longFormat).format(date).replace(/\./g, "");
  return `${day}, ${timeFormat.format(date).replace(":", ".")}`;
}

// "YYYY-MM-DD" → "23 Des" (ref ledger bonus harian)
export function formatDateKey(key: string): string {
  return shortFormat.format(new Date(`${key}T12:00:00+07:00`)).replace(/\./g, "");
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Waktu relatif untuk komentar: "Baru saja", "5 menit lalu", "2 hari lalu", "1 minggu lalu", "3 bulan lalu"
export function formatRelativeTime(date: Date, now: Date = new Date()): string {
  const elapsed = Math.max(0, now.getTime() - date.getTime());
  if (elapsed < MINUTE) return "Baru saja";
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)} menit lalu`;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} jam lalu`;
  if (elapsed < 7 * DAY) return `${Math.floor(elapsed / DAY)} hari lalu`;
  if (elapsed < 30 * DAY) return `${Math.floor(elapsed / (7 * DAY))} minggu lalu`;
  if (elapsed < 365 * DAY) return `${Math.floor(elapsed / (30 * DAY))} bulan lalu`;
  return `${Math.floor(elapsed / (365 * DAY))} tahun lalu`;
}

export type DateRangeKey = "7" | "30" | "kustom";

// Rentang hari kalender Asia/Jakarta untuk laporan dashboard. `from`/`to` inklusif (YYYY-MM-DD);
// `start` inklusif dan `end` eksklusif (awal hari setelah `to`) untuk query `created_at`.
export type DateRange = { key: DateRangeKey; from: string; to: string; start: Date; end: Date };

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function isDateKey(value: string | undefined): value is string {
  if (!value || !DATE_KEY.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Geser tanggal kalender N hari (tanpa terpengaruh zona waktu mesin)
export function addDays(key: string, days: number): string {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Awal hari (00:00 WIB) sebuah tanggal kalender
export function jakartaDayStart(key: string): Date {
  return new Date(`${key}T00:00:00+07:00`);
}

// Dari search params Ringkasan: ?rentang=7|30|kustom&dari=&sampai=. Nilai tidak sah → 30 hari terakhir.
export function resolveDateRange(
  params: { rentang?: string; dari?: string; sampai?: string },
  now: Date = new Date(),
): DateRange {
  const today = jakartaDateKey(now);
  const make = (key: DateRangeKey, from: string, to: string): DateRange => ({
    key,
    from,
    to,
    start: jakartaDayStart(from),
    end: jakartaDayStart(addDays(to, 1)),
  });
  if (params.rentang === "7") return make("7", addDays(today, -6), today);
  if (params.rentang === "kustom") {
    const from = isDateKey(params.dari) ? params.dari : addDays(today, -29);
    const to = isDateKey(params.sampai) ? params.sampai : today;
    return from <= to ? make("kustom", from, to) : make("kustom", to, from);
  }
  return make("30", addDays(today, -29), today);
}
