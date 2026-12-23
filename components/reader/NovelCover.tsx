import Image from "next/image";

import { cn } from "@/lib/utils";

// card = kartu rak Beranda (140px), banner = sampul banner (104px), shelf = Rak saya (88px),
// thumb = daftar Jelajah (76px), hero = detail (172px), mini = tabel dashboard (36px, tanpa judul pengganti)
const SIZES = {
  hero: { image: "172px", text: "p-4 text-xl leading-7" },
  card: { image: "140px", text: "p-3 text-lg leading-6" },
  banner: { image: "104px", text: "p-2.5 text-sm leading-5" },
  shelf: { image: "88px", text: "p-2 text-xs leading-4" },
  thumb: { image: "76px", text: "p-2 text-xs leading-4" },
  mini: { image: "36px", text: "hidden" },
} as const;

type Props = {
  title: string;
  coverPath: string | null;
  // Lebar tampil, untuk `sizes` gambar & ukuran judul pengganti
  size: keyof typeof SIZES;
  // Isi bila sampul berdiri sendiri (detail novel); kosong = dekoratif, judul sudah ada di dekatnya
  label?: string;
  className?: string;
};

// Sampul novel 2:3. `coverPath` relatif ke UPLOAD_DIR dan disajikan lewat /api/files (feature 14).
// Tanpa sampul: bidang warna dengan judul serif, meniru tata letak sampul di desain.
export function NovelCover({ title, coverPath, size, label, className }: Props) {
  return (
    <span
      role={label && !coverPath ? "img" : undefined}
      aria-label={label && !coverPath ? label : undefined}
      className={cn("relative block aspect-2/3 w-full overflow-hidden rounded-[4px] bg-primary-soft", className)}
    >
      {coverPath ? (
        <Image
          src={`/api/files/${coverPath}`}
          alt={label ?? ""}
          fill
          unoptimized
          sizes={SIZES[size].image}
          className="object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 line-clamp-4 font-serif font-semibold text-pretty text-primary",
            SIZES[size].text,
          )}
        >
          {title}
        </span>
      )}
    </span>
  );
}
