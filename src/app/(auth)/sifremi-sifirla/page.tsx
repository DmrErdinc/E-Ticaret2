"use client";

import { useState, useTransition, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { resetPassword } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Lock, Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";

export default function SifremiSifirlaPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [isPending, startTransition] = useTransition();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Token yoksa hata göster
  if (!token) {
    return (
      <div className="flex min-h-[calc(100vh-160px)] items-center justify-center px-4">
        <div className="w-full max-w-md text-center space-y-4">
          <XCircle className="h-16 w-16 text-red-400 mx-auto" />
          <h2 className="text-xl font-semibold">Geçersiz Bağlantı</h2>
          <p className="text-muted-foreground text-sm">
            Bu şifre sıfırlama bağlantısı geçersiz. Lütfen yeni bir bağlantı alın.
          </p>
          <Link href="/sifremi-unuttum">
            <Button variant="HİERA" className="mt-2">Yeni Bağlantı Al</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Şifre en az 8 karakter olmalıdır");
      return;
    }
    if (password !== confirmPassword) {
      setError("Şifreler eşleşmiyor");
      return;
    }

    startTransition(async () => {
      const fd = new FormData();
      fd.append("token", token);
      fd.append("password", password);
      fd.append("confirmPassword", confirmPassword);
      const result = await resetPassword(fd);

      if (result.success) {
        setDone(true);
        setTimeout(() => router.push("/giris"), 3000);
      } else {
        setError(result.error || "Bir hata oluştu");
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
          {done ? (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Şifre Güncellendi!</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Şifreniz başarıyla değiştirildi. Giriş sayfasına yönlendiriliyorsunuz...
                </p>
              </div>
              <Link href="/giris">
                <Button variant="HİERA" className="w-full">Giriş Yap</Button>
              </Link>
            </div>
          ) : (
            <>
              <div>
                <div className="flex justify-center mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-HİERA-50">
                    <Lock className="h-6 w-6 text-HİERA-500" />
                  </div>
                </div>
                <h2 className="text-xl font-semibold text-center text-gray-900">Yeni Şifre Belirle</h2>
                <p className="mt-2 text-sm text-center text-muted-foreground">
                  En az 8 karakter uzunluğunda güçlü bir şifre seçin.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="password">Yeni Şifre</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="En az 8 karakter"
                      className="pr-10"
                      disabled={isPending}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {/* Güç göstergesi */}
                  {password && (
                    <div className="flex gap-1 mt-1">
                      {[1,2,3,4].map((i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            password.length >= i * 3
                              ? password.length >= 12 ? "bg-green-500" : password.length >= 8 ? "bg-yellow-400" : "bg-red-400"
                              : "bg-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Şifre Tekrar</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Şifreyi tekrar girin"
                      className={`pr-10 ${
                        confirmPassword && confirmPassword !== password
                          ? "border-red-400 focus-visible:ring-red-400"
                          : ""
                      }`}
                      disabled={isPending}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword && confirmPassword !== password && (
                    <p className="text-xs text-red-500">Şifreler eşleşmiyor</p>
                  )}
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    <XCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isPending || (!!confirmPassword && password !== confirmPassword)}
                  variant="HİERA"
                  className="w-full gap-2"
                  id="reset-password-btn"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Güncelleniyor...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Şifremi Güncelle
                    </>
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
