"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface FilterSidebarProps {
  brands: { id: string; name: string; slug: string }[];
  currentBrand?: string;
  currentMin?: string;
  currentMax?: string;
}

export function FilterSidebar({ brands, currentBrand, currentMin, currentMax }: FilterSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [minPrice, setMinPrice] = useState(currentMin || "");
  const [maxPrice, setMaxPrice] = useState(currentMax || "");

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) params.set("min", minPrice); else params.delete("min");
    if (maxPrice) params.set("max", maxPrice); else params.delete("max");
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const clearFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    router.push(pathname);
  };

  const toggleBrand = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (currentBrand === slug) {
      params.delete("brand");
    } else {
      params.set("brand", slug);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const hasFilters = currentBrand || currentMin || currentMax;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Filtreler</h3>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-HİERA-600 hover:underline"
          >
            Temizle
          </button>
        )}
      </div>

      {/* Price range */}
      <div>
        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Fiyat Aralığı</h4>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min ₺"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="text-sm h-8"
          />
          <span className="text-muted-foreground text-xs">—</span>
          <Input
            type="number"
            placeholder="Max ₺"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="text-sm h-8"
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="w-full mt-2 h-8 text-xs"
          onClick={applyFilters}
        >
          Uygula
        </Button>
      </div>

      {/* Brands */}
      {brands.length > 0 && (
        <>
          <Separator />
          <div>
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Marka</h4>
            <div className="space-y-2">
              {brands.map((brand) => (
                <label
                  key={brand.id}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={currentBrand === brand.slug}
                    onChange={() => toggleBrand(brand.slug)}
                    className="h-3.5 w-3.5 rounded border-gray-300 text-HİERA-600 focus:ring-HİERA-500"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-HİERA-600 transition-colors">
                    {brand.name}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
