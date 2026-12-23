"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

type Props = {
  label: string;
};

// Muat ulang data server halaman ini tanpa reload penuh browser
export function ReloadButton({ label }: Props) {
  const router = useRouter();
  return (
    <Button variant="outline" onClick={() => router.refresh()}>
      {label}
    </Button>
  );
}
