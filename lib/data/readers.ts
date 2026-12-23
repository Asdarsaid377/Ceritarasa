import "server-only";

import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { user } from "@/db/schema";

type ConfirmAgeResult = { success: true } | { success: false; error: string };

// Catat konfirmasi usia 18+. Hanya mengisi sekali — waktu konfirmasi pertama tidak pernah ditimpa.
export async function confirmReaderAge(readerId: string): Promise<ConfirmAgeResult> {
  try {
    await db
      .update(user)
      .set({ ageConfirmedAt: new Date() })
      .where(and(eq(user.id, readerId), isNull(user.ageConfirmedAt)));
    return { success: true };
  } catch (error) {
    console.error("[data/readers.confirmReaderAge]", error);
    return { success: false, error: "Konfirmasi usia gagal disimpan" };
  }
}
