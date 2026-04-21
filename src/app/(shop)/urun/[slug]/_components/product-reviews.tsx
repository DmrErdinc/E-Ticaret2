import { Star } from "lucide-react";

interface ProductReviewsProps {
  productId: string;
  productName: string;
}

/**
 * Değerlendirme sistemi henüz aktif değil.
 * Prisma şemasına Review modeli eklendiğinde bu bileşen gerçek data ile çalışacak.
 */
export async function ProductReviews({ productId: _productId, productName }: ProductReviewsProps) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-6">
        <Star className="h-5 w-5 text-HİERA-500" />
        <h2 className="font-display text-2xl font-light">Değerlendirmeler</h2>
      </div>
      <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-xl bg-gray-50/50">
        <div className="flex justify-center gap-1 mb-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="h-6 w-6 opacity-20" />
          ))}
        </div>
        <p className="text-sm font-medium">
          &ldquo;{productName}&rdquo; için henüz değerlendirme yapılmamış.
        </p>
        <p className="text-xs mt-1.5 text-muted-foreground/70">
          Değerlendirme sistemi çok yakında aktif olacak.
        </p>
      </div>
    </section>
  );
}
