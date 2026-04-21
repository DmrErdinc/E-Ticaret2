import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { BankAccountManager } from "./_components/bank-account-manager";

export const metadata: Metadata = { title: "Banka Hesapları — HİERA Admin" };

export default async function BankAccountsPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const accounts = await prisma.bankAccount.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Banka Hesapları</h1>
        <p className="text-sm text-gray-500">
          Havale/EFT ödemeleri için banka bilgileri
        </p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <BankAccountManager initialAccounts={accounts} />
        </CardContent>
      </Card>
    </div>
  );
}
