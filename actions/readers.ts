"use server";

import { confirmReaderAge } from "@/lib/data/readers";
import { getReader } from "@/lib/session";

type ActionResult = { success: true } | { success: false; error: string };

// Dipanggil gerbang usia setelah sesi (anonim) ada. Id pembaca selalu dari sesi.
export async function confirmAgeAction(): Promise<ActionResult> {
  const reader = await getReader();
  if (!reader) {
    return { success: false, error: "Sesi belum ada. Muat ulang halaman, lalu coba lagi." };
  }
  const result = await confirmReaderAge(reader.id);
  if (!result.success) {
    return { success: false, error: "Konfirmasi gagal disimpan. Coba lagi sebentar lagi." };
  }
  return { success: true };
}
