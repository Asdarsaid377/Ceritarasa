"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  text: string;
};

// Sinopsis dipotong 4 baris + "Baca selengkapnya". Tombol hanya muncul bila teks memang terpotong.
// Referensi: canvas → DetailNovel (Sinopsis).
export function SynopsisText({ text }: Props) {
  // Id unik: halaman detail lain yang pernah dibuka tetap ada (tersembunyi) di DOM
  const id = useId();
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Diukur ulang saat lebar berubah (rotasi layar, ukuran huruf)
    const measure = () => setClamped(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <p
        id={id}
        ref={ref}
        className={cn("text-base leading-6 text-pretty whitespace-pre-line", !expanded && "line-clamp-4")}
      >
        {text}
      </p>
      {(clamped || expanded) && (
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((value) => !value)}
          className="-mb-2 -ml-3 self-start px-3"
        >
          {expanded ? "Tutup sinopsis" : "Baca selengkapnya"}
        </Button>
      )}
    </>
  );
}
