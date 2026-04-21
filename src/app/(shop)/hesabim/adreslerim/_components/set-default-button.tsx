"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setDefaultAddress } from "@/actions/address.actions";
import { toast } from "sonner";
import { Star, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function SetDefaultButton({ addressId }: { addressId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handle = () => {
    startTransition(async () => {
      const res = await setDefaultAddress(addressId);
      if (res.success) {
        toast.success("Varsayılan adres güncellendi");
        router.refresh();
      } else {
        toast.error(res.error || "Bir hata oluştu");
      }
    });
  };

  return (
    <Button variant="outline" size="sm" onClick={handle} disabled={isPending} className="gap-1.5">
      {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Star className="h-3 w-3" />}
      Varsayılan Yap
    </Button>
  );
}
