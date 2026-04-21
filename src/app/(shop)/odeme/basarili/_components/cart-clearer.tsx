"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart.store";

/**
 * Success sayfasında sepeti temizler.
 * Kredi kartı ödemelerinde sepet checkout'ta temizlenmiyor,
 * burada Shopier callback onayından sonra temizleniyor.
 */
export function CartClearer() {
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return null;
}
