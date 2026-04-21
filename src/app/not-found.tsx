import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sayfa Bulunamadı (404) — HİERA",
};

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-HİERA-50">
        <SearchX className="h-9 w-9 text-HİERA-400" />
      </div>
      <h1 className="font-display text-5xl font-light text-HİERA-700 mb-2">404</h1>
      <h2 className="font-display text-2xl font-light mb-3">Sayfa Bulunamadı</h2>
      <p className="text-muted-foreground text-sm mb-8 max-w-sm">
        Aradığınız sayfa taşınmış, silinmiş veya hiç var olmamış olabilir.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/">
          <Button variant="HİERA" size="lg">Ana Sayfaya Dön</Button>
        </Link>
        <Link href="/arama">
          <Button variant="outline" size="lg">Ürün Ara</Button>
        </Link>
      </div>
    </div>
  );
}
