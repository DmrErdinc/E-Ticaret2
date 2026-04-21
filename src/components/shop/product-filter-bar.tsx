"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductFilterBarProps {
  currentSort?: string;
  currentMin?: string;
  currentMax?: string;
  currentSearch?: string;
  total?: number;
  hideSearch?: boolean;
  sortParamKey?: string;
  minParamKey?: string;
  maxParamKey?: string;
  searchParamKey?: string;
  pageParamKey?: string;
}

const SORT_OPTIONS = [
  { value: "newest", label: "En Yeni" },
  { value: "price-asc", label: "Fiyat ↑" },
  { value: "price-desc", label: "Fiyat ↓" },
  { value: "bestseller", label: "Çok Satan" },
  { value: "discount", label: "En Yüksek İndirim" },
];

export function ProductFilterBar({
  currentSort = "newest",
  currentMin = "",
  currentMax = "",
  currentSearch = "",
  total,
  hideSearch = false,
  sortParamKey = "sort",
  minParamKey = "min",
  maxParamKey = "max",
  searchParamKey = "q",
  pageParamKey = "page",
}: ProductFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [minPrice, setMinPrice] = useState(currentMin);
  const [maxPrice, setMaxPrice] = useState(currentMax);
  const [searchVal, setSearchVal] = useState(currentSearch);
  const [showFilters, setShowFilters] = useState(false);

  const buildParams = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(pageParamKey);
    Object.entries(overrides).forEach(([k, v]) => {
      if (v !== undefined && v !== "") params.set(k, v);
      else params.delete(k);
    });
    return params.toString();
  };

  const navigate = (overrides: Record<string, string | undefined>) => {
    const qs = buildParams(overrides);
    startTransition(() => {
      router.push(`${pathname}${qs ? `?${qs}` : ""}`);
    });
  };

  const handleSort = (value: string) => navigate({ [sortParamKey]: value });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ [searchParamKey]: searchVal || undefined });
  };

  const applyPrice = () => {
    navigate({
      [minParamKey]: minPrice || undefined,
      [maxParamKey]: maxPrice || undefined,
    });
  };

  const clearPrice = () => {
    setMinPrice("");
    setMaxPrice("");
    navigate({ [minParamKey]: undefined, [maxParamKey]: undefined });
  };

  const clearAll = () => {
    setMinPrice("");
    setMaxPrice("");
    setSearchVal("");
    startTransition(() => router.push(pathname));
  };

  const hasActiveFilters = currentMin || currentMax || currentSearch;
  const hasPriceFilter = currentMin || currentMax;

  return (
    <div className="space-y-3">
      {/* Top row — search + sort + filtre toggle */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        {!hideSearch && (
          <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Ürün veya kategori ara..."
              className="w-full pl-9 pr-9 h-9 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-HİERA-400 transition-shadow"
            />
            {searchVal && (
              <button
                type="button"
                onClick={() => { setSearchVal(""); navigate({ [searchParamKey]: undefined }); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        )}

        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:block whitespace-nowrap">Sırala:</span>
          <select
            value={currentSort}
            onChange={(e) => handleSort(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-HİERA-400 cursor-pointer"
            disabled={isPending}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Fiyat Filtrele toggle */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowFilters((v) => !v)}
          className={cn(
            "gap-1.5 h-9 text-sm",
            hasPriceFilter && "border-HİERA-400 text-HİERA-600 bg-HİERA-50"
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Fiyat
          {hasPriceFilter && (
            <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-HİERA-600 text-[10px] text-white">
              1
            </span>
          )}
        </Button>

        {/* Clear all */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Temizle
          </button>
        )}

        {/* Total */}
        {total !== undefined && (
          <p className="text-xs text-muted-foreground ml-auto hidden sm:block">
            {isPending ? "..." : `${total} ürün`}
          </p>
        )}
      </div>

      {/* Price filter panel */}
      {showFilters && (
        <div className="flex flex-wrap items-end gap-4 p-4 rounded-xl border border-HİERA-100 bg-HİERA-50/40 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Fiyat Aralığı</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min ₺"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                min={0}
                className="w-28 h-8 rounded-md border border-input bg-white px-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-HİERA-400"
              />
              <span className="text-muted-foreground text-sm">—</span>
              <input
                type="number"
                placeholder="Max ₺"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                min={0}
                className="w-28 h-8 rounded-md border border-input bg-white px-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-HİERA-400"
              />
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="HİERA" className="h-7 text-xs px-3" onClick={applyPrice}>
                Uygula
              </Button>
              {hasPriceFilter && (
                <Button size="sm" variant="ghost" className="h-7 text-xs px-2 text-muted-foreground" onClick={clearPrice}>
                  Sıfırla
                </Button>
              )}
            </div>
          </div>

          {/* Active chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-1.5 items-center ml-auto self-end">
              {hasPriceFilter && (
                <span className="inline-flex items-center gap-1 text-xs bg-HİERA-100 text-HİERA-700 px-2.5 py-1 rounded-full">
                  {currentMin ? `₺${currentMin}` : ""}
                  {currentMin && currentMax ? " — " : ""}
                  {currentMax ? `₺${currentMax}` : ""}
                  <button type="button" onClick={clearPrice}><X className="h-3 w-3" /></button>
                </span>
              )}
              {currentSearch && (
                <span className="inline-flex items-center gap-1 text-xs bg-HİERA-100 text-HİERA-700 px-2.5 py-1 rounded-full">
                  &quot;{currentSearch}&quot;
                  <button
                    type="button"
                    onClick={() => { setSearchVal(""); navigate({ [searchParamKey]: undefined }); }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
