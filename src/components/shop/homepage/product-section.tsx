import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";
import type { ProductCardData } from "@/types";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: ProductCardData[];
  viewAllHref: string;
  sectionType?: "new" | "bestseller" | "discount" | "featured";
  bgClass?: string;
}

export function ProductSection({
  title,
  subtitle,
  products,
  viewAllHref,
  sectionType,
  bgClass = "bg-white",
}: ProductSectionProps) {
  const accentColors = {
    new: "text-HİERA-600",
    bestseller: "text-gold-600",
    discount: "text-red-500",
    featured: "text-HİERA-600",
  };

  const accentColor = sectionType ? accentColors[sectionType] : "text-HİERA-600";

  return (
    <section className={cn("py-16 md:py-20", bgClass)}>
      <div className="container mx-auto px-4 lg:px-8">
        {/* Heading */}
        <div className="mb-10 flex flex-col items-center text-center">
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
          <h2 className="section-title mt-1">{title}</h2>
          <div className="mt-4 mx-auto h-px w-12 bg-HİERA-400" />
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* View all button */}
        <div className="mt-10 text-center">
          <Link href={viewAllHref}>
            <Button
              variant="HİERA-outline"
              size="lg"
              className="gap-2 min-w-[200px]"
            >
              Tümünü Gör
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
