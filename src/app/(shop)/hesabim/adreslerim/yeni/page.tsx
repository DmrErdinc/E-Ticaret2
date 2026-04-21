import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AddressForm } from "../_components/address-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Yeni Adres — HİERA" };

export default async function NewAddressPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string };
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const provinces = await prisma.province.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-2xl">
      <h1 className="font-display text-2xl font-light mb-8">Yeni Adres Ekle</h1>
      <AddressForm
        provinces={provinces}
        callbackUrl={searchParams.callbackUrl || "/hesabim/adreslerim"}
      />
    </div>
  );
}
