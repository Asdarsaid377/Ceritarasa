"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const WIDTHS = { narrow: "max-w-130", default: "max-w-140", wide: "max-w-150" } as const;

// Panel kanan dashboard untuk form tambah/ubah (desain: DashPaketForm 520px, DashBannerForm 560px, DashRakForm 600px).
export function SidePanel({
  open,
  onClose,
  width = "default",
  children,
}: {
  open: boolean;
  onClose: () => void;
  width?: keyof typeof WIDTHS;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          className={cn(
            "fixed inset-y-0 right-0 z-40 flex w-full flex-col bg-popover text-sm leading-5 text-popover-foreground outline-none transition-transform duration-200 ease-out data-ending-style:translate-x-full data-starting-style:translate-x-full motion-reduce:transition-none",
            WIDTHS[width],
          )}
        >
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function PanelHeader({ title }: { title: string }) {
  return (
    <div className="flex flex-none items-center justify-between border-b border-border py-3.5 pr-3.5 pl-6">
      <Dialog.Title className="text-lg leading-[26px] font-semibold">{title}</Dialog.Title>
      <Dialog.Close
        aria-label="Tutup"
        className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <X aria-hidden="true" strokeWidth={1.8} className="size-5.5" />
      </Dialog.Close>
    </div>
  );
}

export function PanelFooter({ error, pending, canSave }: { error: string | null; pending: boolean; canSave: boolean }) {
  return (
    <div className="flex flex-none flex-col gap-3 border-t border-border px-6 py-3.5">
      {error && (
        <p role="alert" className="text-sm leading-5 text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2.5">
        <Dialog.Close render={<Button type="button" variant="outline" size="sm" className="dash:min-h-9 dash:px-3.5" />}>Batal</Dialog.Close>
        <Button type="submit" size="sm" disabled={!canSave || pending} aria-busy={pending} className="dash:min-h-9 dash:px-3.5">
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
      </div>
    </div>
  );
}
