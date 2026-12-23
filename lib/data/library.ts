import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { libraryItems, novels } from "@/db/schema";

type SetSavedResult = { success: true; data: { saved: boolean } } | { success: false; error: string };

// Simpan / hapus novel dari "Rak saya". Idempoten: simpan dua kali atau hapus yang tidak ada tetap sukses.
// Hanya novel yang tampil yang bisa disimpan; menghapus selalu boleh.
export async function setNovelSaved(readerId: string, novelId: string, saved: boolean): Promise<SetSavedResult> {
  try {
    if (!saved) {
      await db
        .delete(libraryItems)
        .where(and(eq(libraryItems.readerId, readerId), eq(libraryItems.novelId, novelId)));
      return { success: true, data: { saved: false } };
    }

    const [novel] = await db
      .select({ id: novels.id })
      .from(novels)
      .where(and(eq(novels.id, novelId), eq(novels.visible, true)))
      .limit(1);
    if (!novel) return { success: false, error: "NOVEL_NOT_FOUND" };

    await db.insert(libraryItems).values({ readerId, novelId }).onConflictDoNothing();
    return { success: true, data: { saved: true } };
  } catch (error) {
    console.error("[data/library.setNovelSaved]", error);
    return { success: false, error: "Rak gagal diperbarui" };
  }
}
