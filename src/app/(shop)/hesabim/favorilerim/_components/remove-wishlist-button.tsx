"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { removeFromWishlist } from "@/actions/wishlist.actions";
import { toast } from "sonner";
import { X, Loader2 } from "lucide-react";

export function RemoveWishlistButton({ wishlistId }: { wishlistId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const res = await removeFromWishlist(wishlistId);
          if (res.success) {
            toast.success("Favorilerden kaldırıldı");
            router.refresh();
          } else {
            toast.error(res.error || "Bir hata oluştu");
          }
        });
      }}
      disabled={isPending}
      className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 border border-border shadow-sm hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
      aria-label="Favorilerden kaldır"
    >
      {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
    </button>
  );
}
