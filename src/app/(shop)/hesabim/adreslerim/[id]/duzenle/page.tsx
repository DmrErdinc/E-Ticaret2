import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AddressForm } from "../../_components/address-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Adres Düzenle — HİERA" };

export default async function EditAddressPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const [address, provinces] = await Promise.all([
    prisma.address.findFirst({
      where: { id: params.id, userId: session.user.id },
      include: { province: true, district: true },
    }),
    prisma.province.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!address) notFound();

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-2xl">
      <h1 className="font-display text-2xl font-light mb-8">Adresi Düzenle</h1>
      <AddressForm
        provinces={provinces}
        callbackUrl="/hesabim/adreslerim"
        editAddressId={params.id}
        defaultValues={{
          title: address.title,
          firstName: address.firstName,
          lastName: address.lastName,
          phone: address.phone,
          provinceId: address.provinceId,
          districtId: address.districtId,
          neighborhoodId: address.neighborhoodId,
          street: address.street,
          buildingNo: address.buildingNo,
          apartmentNo: address.apartmentNo ?? "",
          postalCode: address.postalCode ?? "",
          addressDetail: address.addressDetail ?? "",
          isDefault: address.isDefault,
        }}
      />
    </div>
  );
}
