import Image from "next/image";

import { cn } from "@/lib/utils";

// card = kartu rak (140px), banner = sampul banner (104px), thumb = daftar Jelajah (76px)
const SIZES = {
  card: { image: "140px", text: "p-3 text-lg leading-6" },
  banner: { image: "104px", text: "p-2.5 text-sm leading-5" },
  thumb: { image: "76px", text: "p-2 text-xs leading-4" },
} as const;

type Props = {
  title: string;
  coverPath: string | null;
  // Lebar tampil, untuk `sizes` gambar & ukuran judul pengganti
  size: "card" | "banner" | "thumb";
  className?: string;
};

// Sampul novel 2:3. `coverPath` relatif ke UPLOAD_DIR dan disajikan lewat /api/files (feature 14).
// Tanpa sampul: bidang warna dengan judul serif, meniru tata letak sampul di desain.
export function NovelCover({ title, coverPath, size, className }: Props) {
  return (
    <span
      className={cn("relative block aspect-2/3 w-full overflow-hidden rounded-[4px] bg-primary-soft", className)}
    >
      {coverPath ? (
        <Image
          src={`/api/files/${coverPath}`}
          alt=""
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
