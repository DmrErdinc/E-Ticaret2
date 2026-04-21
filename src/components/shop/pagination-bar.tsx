"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
}

export function PaginationBar({ currentPage, totalPages }: PaginationBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const goTo = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2
  );

  const rendered: (number | "...")[] = [];
  let prev = 0;
  for (const p of pages) {
    if (p - prev > 1) rendered.push("...");
    rendered.push(p);
    prev = p;
  }

  return (
    <div className="flex items-center justify-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={() => goTo(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Önceki sayfa"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {rendered.map((item, i) =>
        item === "..." ? (
          <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">…</span>
        ) : (
          <Button
            key={item}
            variant={item === currentPage ? "HİERA" : "outline"}
            size="icon"
            onClick={() => goTo(item as number)}
          >
            {item}
          </Button>
        )
      )}

      <Button
        variant="outline"
        size="icon"
        onClick={() => goTo(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Sonraki sayfa"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
