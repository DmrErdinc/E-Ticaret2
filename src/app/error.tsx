"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
        <AlertTriangle className="h-9 w-9 text-destructive" />
      </div>
      <h1 className="font-display text-5xl font-light text-destructive mb-2">500</h1>
      <h2 className="font-display text-2xl font-light mb-3">Bir Hata Oluştu</h2>
      <p className="text-muted-foreground text-sm mb-8 max-w-sm">
        Beklenmedik bir sorun oluştu. Lütfen sayfayı yenilemeyi deneyin.
      </p>
      {process.env.NODE_ENV === "development" && error.message && (
        <pre className="mb-6 max-w-xl rounded-lg bg-gray-100 p-4 text-left text-xs text-destructive overflow-auto">
          {error.message}
        </pre>
      )}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button variant="HİERA" size="lg" onClick={reset}>Yeniden Dene</Button>
        <Link href="/"><Button variant="outline" size="lg">Ana Sayfaya Dön</Button></Link>
      </div>
    </div>
  );
}
