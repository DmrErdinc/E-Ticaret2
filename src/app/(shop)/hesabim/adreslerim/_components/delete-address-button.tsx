"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteAddress } from "@/actions/address.actions";
import { toast } from "sonner";
import { Trash2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function DeleteAddressButton({ addressId }: { addressId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    if (!confirm("Bu adresi silmek istediğinize emin misiniz?")) return;
    startTransition(async () => {
      const res = await deleteAddress(addressId);
      if (res.success) {
        toast.success("Adres silindi");
        router.refresh();
      } else {
        toast.error(res.error || "Bir hata oluştu");
      }
    });
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending}
      className="text-destructive hover:text-destructive hover:bg-destructive/10"
    >
      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </Button>
  );
}
