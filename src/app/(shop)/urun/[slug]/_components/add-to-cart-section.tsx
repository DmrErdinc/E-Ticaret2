"use client";

import { useState, useTransition } from "react";
import { useCartStore } from "@/stores/cart.store";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Heart, Minus, Plus, CheckCircle, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { CartItem } from "@/types";
import { toggleWishlist } from "@/actions/wishlist.actions";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

interface Variant {
  id: string;
  name: string;
  sku?: string | null;
  stock: number;
  priceDiff: number;
  size?: string | null;
  color?: string | null;
  colorHex?: string | null;
}

interface ProductForCart {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  hasVariants: boolean;
  variants: Variant[];
  imageUrl?: string;
  sku?: string | null;
}

interface AddToCartSectionProps {
  product: ProductForCart;
  isWishlisted?: boolean;
}

export function AddToCartSection({ product, isWishlisted = false }: AddToCartSectionProps) {
  const addItem = useCartStore((s) => s.addItem);
  const { data: session } = useSession();
  const router = useRouter();
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    product.hasVariants && product.variants.length === 1 ? product.variants[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(isWishlisted);
  const [wishlistPending, startWishlistTransition] = useTransition();

  const handleWishlist = () => {
    if (!session) {
      router.push("/giris");
      return;
    }
    startWishlistTransition(async () => {
      const result = await toggleWishlist(product.id);
      if (result.success) {
        setWishlisted(result.data?.isWishlisted ?? false);
        toast.success(result.message);
      } else {
        toast.error(result.error);
      }
    });
  };

  const currentStock = selectedVariant ? selectedVariant.stock : product.stock;
  const effectivePrice = product.price + (selectedVariant?.priceDiff ?? 0);
  const outOfStock = currentStock <= 0;
  const needsVariant = product.hasVariants && !selectedVariant;

  // Group variants by type
  const hasSizes = product.variants.some((v) => v.size);
  const hasColors = product.variants.some((v) => v.color);

  const sizes = hasSizes
    ? Array.from(new Set(product.variants.filter((v) => v.size).map((v) => v.size!)))
    : [];
  const colors = hasColors
    ? product.variants.filter((v) => v.color)
    : [];

  const handleAddToCart = () => {
    if (product.hasVariants && !selectedVariant) {
      toast.error("Lütfen bir seçenek belirtin");
      return;
    }

    const cartItem: CartItem = {
      id: product.hasVariants ? `${product.id}-${selectedVariant!.id}` : product.id,
      productId: product.id,
      variantId: selectedVariant?.id,
      name: product.name,
      slug: product.slug,
      variantName: selectedVariant?.name,
      sku: selectedVariant?.sku || product.sku || undefined,
      price: effectivePrice,
      quantity,
      maxStock: currentStock,
      imageUrl: product.imageUrl,
    };

    addItem(cartItem);
    setAdded(true);
    toast.success(`${product.name} sepete eklendi`);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Variant selectors */}
      {product.hasVariants && (
        <div className="space-y-4">
          {/* Size selector */}
          {sizes.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2.5">
                Beden
                {selectedVariant?.size && (
                  <span className="ml-2 text-muted-foreground font-normal">{selectedVariant.size}</span>
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const variant = product.variants.find((v) => v.size === size);
                  const isSelected = selectedVariant?.size === size;
                  const isOOS = !variant || variant.stock <= 0;
                  return (
                    <button
                      key={size}
                      onClick={() => variant && !isOOS && setSelectedVariant(variant)}
                      disabled={isOOS}
                      className={cn(
                        "h-10 min-w-[2.5rem] px-3 rounded-md border text-sm font-medium transition-all",
                        isSelected
                          ? "border-HİERA-600 bg-HİERA-50 text-HİERA-700"
                          : isOOS
                            ? "border-border bg-gray-50 text-muted-foreground line-through cursor-not-allowed"
                            : "border-border hover:border-HİERA-400 hover:bg-HİERA-50"
                      )}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Color selector */}
          {colors.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2.5">
                Renk
                {selectedVariant?.color && (
                  <span className="ml-2 text-muted-foreground font-normal">{selectedVariant.color}</span>
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                {colors.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  const isOOS = variant.stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      title={`${variant.color}${isOOS ? " - Tükendi" : ""}`}
                      onClick={() => !isOOS && setSelectedVariant(variant)}
                      disabled={isOOS}
                      className={cn(
                        "h-8 w-8 rounded-full border-2 transition-all",
                        isSelected ? "border-HİERA-600 scale-110 shadow-md" : "border-transparent hover:border-HİERA-300",
                        isOOS && "opacity-40 cursor-not-allowed"
                      )}
                      style={{ backgroundColor: variant.colorHex || "#888" }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Generic variant if no size/color */}
          {!hasSizes && !hasColors && (
            <div>
              <p className="text-sm font-medium mb-2.5">Seçenek</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isSelected = selectedVariant?.id === v.id;
                  const isOOS = v.stock <= 0;
                  return (
                    <button
                      key={v.id}
                      onClick={() => !isOOS && setSelectedVariant(v)}
                      disabled={isOOS}
                      className={cn(
                        "h-10 px-4 rounded-md border text-sm transition-all",
                        isSelected ? "border-HİERA-600 bg-HİERA-50 text-HİERA-700" : "border-border hover:border-HİERA-400",
                        isOOS && "opacity-40 cursor-not-allowed line-through"
                      )}
                    >
                      {v.name}
                      {v.priceDiff !== 0 && (
                        <span className="ml-1 text-xs text-muted-foreground">
                          (+{formatCurrency(v.priceDiff)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stock warning */}
      {!outOfStock && currentStock <= 5 && currentStock > 0 && (
        <p className="text-xs text-amber-600 font-medium">
          ⚠ Son {currentStock} ürün!
        </p>
      )}
      {outOfStock && (
        <p className="text-sm text-destructive font-medium">Bu ürün şu an stokta yok</p>
      )}

      {/* Qty + Add to cart */}
      <div className="flex gap-3">
        {/* Quantity */}
        <div className="flex items-center border border-border rounded-md overflow-hidden">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-3 hover:bg-gray-50 transition-colors disabled:opacity-40"
            disabled={quantity <= 1}
            aria-label="Azalt"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="px-4 font-medium text-sm min-w-[2.5rem] text-center">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
            className="px-3 py-3 hover:bg-gray-50 transition-colors disabled:opacity-40"
            disabled={quantity >= currentStock || outOfStock}
            aria-label="Artır"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Add to cart button */}
        <Button
          variant="HİERA"
          size="lg"
          onClick={handleAddToCart}
          disabled={outOfStock || needsVariant}
          className="flex-1 gap-2 font-medium tracking-wide"
          id="add-to-cart-btn"
        >
          {added ? (
            <>
              <CheckCircle className="h-5 w-5" />
              Sepete Eklendi
            </>
          ) : outOfStock ? (
            "Stokta Yok"
          ) : (
            <>
              <ShoppingBag className="h-5 w-5" />
              Sepete Ekle — {formatCurrency(effectivePrice * quantity)}
            </>
          )}
        </Button>
      </div>

      {/* Wishlist */}
      <Button
        variant="outline"
        size="lg"
        className={cn(
          "w-full gap-2 transition-colors",
          wishlisted
            ? "text-red-500 border-red-300 hover:bg-red-50 hover:border-red-400"
            : "text-muted-foreground hover:text-HİERA-600 hover:border-HİERA-300"
        )}
        onClick={handleWishlist}
        disabled={wishlistPending}
        id="wishlist-btn"
      >
        {wishlistPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
        )}
        {wishlisted ? "Favorilerden Çıkar" : "Favorilere Ekle"}
      </Button>
    </div>
  );
}
