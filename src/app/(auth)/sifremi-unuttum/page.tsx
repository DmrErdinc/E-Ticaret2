"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { forgotPassword } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function SifremiUnuttumPage() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("E-posta adresi girin");
      return;
    }

    startTransition(async () => {
      const fd = new FormData();
      fd.append("email", email);
      const result = await forgotPassword(fd);

      if (result.success) {
        setSent(true);
      } else {
        toast.error(result.error || "Bir hata oluştu");
      }
    });
  };

  return (
    <div className="flex min-h-[calc(100vh-160px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <h1 className="text-3xl font-display tracking-[0.25em] text-HİERA-700">HİERA</h1>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-border p-8 space-y-6">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Mail Gönderildi!</h2>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  <strong>{email}</strong> adresine şifre sıfırlama bağlantısı gönderdik.
                  Spam klasörünü de kontrol etmeyi unutmayın.
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Link 1 saat geçerlidir.
              </p>
              <Button
                onClick={() => { setSent(false); setEmail(""); }}
                variant="outline"
                className="w-full"
              >
                Yeniden Gönder
              </Button>
              <Link href="/giris" className="block text-sm text-center text-HİERA-600 hover:underline">
                Giriş sayfasına dön
              </Link>
            </div>
          ) : (
            <>
              <div>
                <div className="flex justify-center mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-HİERA-50">
                    <Mail className="h-6 w-6 text-HİERA-500" />
                  </div>
                </div>
                <h2 className="text-xl font-semibold text-center text-gray-900">Şifremi Unuttum</h2>
                <p className="mt-2 text-sm text-center text-muted-foreground">
                  E-posta adresinizi girin, şifre sıfırlama bağlantısı gönderelim.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">E-posta Adresi</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@email.com"
                    disabled={isPending}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isPending}
                  variant="HİERA"
                  className="w-full gap-2"
                  id="forgot-password-btn"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" />
                      Sıfırlama Linki Gönder
                    </>
                  )}
                </Button>
              </form>

              <div className="flex items-center justify-center">
                <Link
                  href="/giris"
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Giriş sayfasına dön
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
