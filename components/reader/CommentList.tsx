import { Clock } from "lucide-react";

import type { CommentItem } from "@/lib/data/comments";
import { formatRelativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

type Props = {
  approved: CommentItem[];
  // Komentar pembaca ini yang menunggu persetujuan (tampil di atas, hanya untuk dia)
  pending?: CommentItem[];
  // "preview" = cuplikan di halaman detail (jarak lebih rapat)
  variant?: "page" | "preview";
};

// Inisial avatar: huruf awal dua kata pertama, atau dua huruf awal bila hanya satu kata ("Dewi" → "DE")
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length >= 2 ? [words[0][0], words[1][0]] : Array.from(words[0] ?? "").slice(0, 2);
  return letters.join("").toLocaleUpperCase("id-ID");
}

function CommentRow({ comment, own, timeClass }: { comment: CommentItem; own: boolean; timeClass: string }) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 flex-none items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
      >
        {initials(comment.authorName)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap gap-x-2 text-sm leading-5">
          <strong className="font-semibold">
            {comment.authorName}
            {own && " (kamu)"}
          </strong>
          <span className={timeClass}>{formatRelativeTime(comment.createdAt)}</span>
        </span>
        <span className="text-[15px] leading-[23px] whitespace-pre-line text-pretty wrap-anywhere">{comment.body}</span>
        {own && (
          <span className="mt-1.5 flex flex-col items-start gap-1">
            <span className="inline-flex h-6 items-center gap-1 rounded-sm bg-warning-soft px-2 text-xs leading-4 font-semibold text-warning">
              <Clock aria-hidden="true" strokeWidth={1.8} className="size-3.5" />
              Menunggu persetujuan
            </span>
            <span className="text-[13px] leading-5 text-text-secondary">Hanya kamu yang bisa melihatnya.</span>
          </span>
        )}
      </span>
    </li>
  );
}

// Daftar komentar. Referensi: canvas → Komentar, KomentarMenunggu (halaman), DetailNovel (cuplikan).
export function CommentList({ approved, pending = [], variant = "page" }: Props) {
  const timeClass = variant === "preview" ? "text-muted-foreground" : "text-text-secondary";
  return (
    <ul className={cn("flex flex-col", variant === "preview" ? "gap-5" : "gap-6")}>
      {pending.map((comment) => (
        <CommentRow key={comment.id} comment={comment} own timeClass={timeClass} />
      ))}
      {approved.map((comment) => (
        <CommentRow key={comment.id} comment={comment} own={false} timeClass={timeClass} />
      ))}
    </ul>
  );
}
