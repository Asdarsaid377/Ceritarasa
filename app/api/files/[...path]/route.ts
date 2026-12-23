import { readUpload } from "@/lib/storage";

// Sajikan file upload (sampul) dari UPLOAD_DIR. Nama file = UUID baru setiap upload, jadi aman di-cache selamanya.
// Pencegahan path traversal ada di lib/storage (tolak "..", resolve lalu cek prefix UPLOAD_DIR).
export async function GET(_request: Request, { params }: RouteContext<"/api/files/[...path]">): Promise<Response> {
  const { path } = await params;
  const file = await readUpload(path);
  if (!file.found) {
    return new Response("Tidak ditemukan", { status: 404 });
  }
  return new Response(Buffer.from(file.bytes), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
