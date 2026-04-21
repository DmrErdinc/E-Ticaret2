import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "./_components/profile-form";
import { PasswordForm } from "./_components/password-form";
import { Settings } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hesap Ayarları — HİERA" };

export default async function AccountSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris?callbackUrl=/hesabim/ayarlar");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, phone: true },
  });

  if (!user) redirect("/giris");

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Settings className="h-5 w-5 text-HİERA-500" />
        <h1 className="font-display text-2xl font-light">Hesap Ayarları</h1>
      </div>

      <div className="space-y-6">
        {/* Profile Info */}
        <section className="bg-white border border-border rounded-xl p-6">
          <h2 className="font-semibold text-base mb-5">Profil Bilgileri</h2>
          <ProfileForm user={user} />
        </section>

        {/* Password */}
        <section className="bg-white border border-border rounded-xl p-6">
          <h2 className="font-semibold text-base mb-5">Şifre Değiştir</h2>
          <PasswordForm userId={user.id} />
        </section>
      </div>
    </div>
  );
}
