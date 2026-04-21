import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminProfileForm } from "./_components/admin-profile-form";
import { User } from "lucide-react";

export const metadata: Metadata = { title: "Profilim — HİERA Admin" };

export default async function AdminProfilPage() {
  const session = await auth();
  if (!session?.user?.id || !session?.user?.role ||
    !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    redirect("/admin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  if (!user) redirect("/admin");

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <User className="h-5 w-5 text-HİERA-600" />
          <h1 className="text-2xl font-bold text-gray-900">Profilim</h1>
        </div>
        <p className="text-sm text-gray-500">Hesap bilgilerinizi ve şifrenizi güncelleyin.</p>
      </div>

      <AdminProfileForm user={user} />
    </div>
  );
}
