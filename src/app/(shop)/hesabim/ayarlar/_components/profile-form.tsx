"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { updateProfile } from "@/actions/account.actions";

interface User {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
}

export function ProfileForm({ user }: { user: User }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateProfile(formData);
      if (res.success) {
        toast.success("Profil güncellendi");
        router.refresh();
      } else {
        toast.error(res.error || "Güncelleme başarısız");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Ad Soyad</Label>
          <Input id="profile-name" name="name" defaultValue={user.name ?? ""} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="profile-email">E-posta</Label>
          <Input id="profile-email" name="email" type="email" defaultValue={user.email ?? ""} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="profile-phone">Telefon</Label>
          <Input id="profile-phone" name="phone" type="tel" defaultValue={user.phone ?? ""} placeholder="05XX XXX XX XX" />
        </div>
      </div>
      <Button type="submit" variant="HİERA" disabled={isPending} className="gap-2">
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Kaydet
      </Button>
    </form>
  );
}
