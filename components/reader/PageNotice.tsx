import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  icon: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode;
};

// Pesan satu layar (404, galat) dengan pola empty state aplikasi pembaca (context/ui-registry.md → Rak/Beranda kosong).
// Bisa dipakai di Server maupun Client Component: tanpa state, aksi dikirim lewat children.
export function PageNotice({ icon: Icon, title, text, children }: Props) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 py-10 text-center">
      <Icon aria-hidden="true" strokeWidth={1.6} className="size-11 text-primary" />
      <h1 className="mt-2 max-w-full text-xl leading-7 font-semibold text-balance">{title}</h1>
      <p className="mb-3 max-w-[20em] text-balance text-text-secondary">{text}</p>
      {children ? <div className="flex flex-wrap justify-center gap-3">{children}</div> : null}
    </div>
  );
}
