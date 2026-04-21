"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, KeyRound } from "lucide-react";
import { updatePassword } from "@/actions/account.actions";
import { useRef } from "react";

export function PasswordForm({ userId }: { userId: string }) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    if (formData.get("newPassword") !== formData.get("confirmPassword")) {
      toast.error("Yeni şifreler eşleşmiyor");
      return;
    }

    startTransition(async () => {
      const res = await updatePassword(formData);
      if (res.success) {
        toast.success("Şifre güncellendi");
        formRef.current?.reset();
      } else {
        toast.error(res.error || "Şifre güncellenemedi");
      }
    });
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="current-password">Mevcut Şifre</Label>
        <Input id="current-password" name="currentPassword" type="password" required minLength={6} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="new-password">Yeni Şifre</Label>
        <Input id="new-password" name="newPassword" type="password" required minLength={8} />
        <p className="text-xs text-muted-foreground">En az 8 karakter olmalıdır.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirm-password">Yeni Şifre (Tekrar)</Label>
        <Input id="confirm-password" name="confirmPassword" type="password" required minLength={8} />
      </div>
      <Button type="submit" variant="outline" disabled={isPending} className="gap-2">
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
        Şifreyi Güncelle
      </Button>
    </form>
  );
}
