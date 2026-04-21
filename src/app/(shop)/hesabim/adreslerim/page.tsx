import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { MapPin, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteAddressButton } from "./_components/delete-address-button";
import { SetDefaultButton } from "./_components/set-default-button";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Adreslerim — HİERA" };

export default async function AddressesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris?callbackUrl=/hesabim/adreslerim");

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    include: { province: true, district: true },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <MapPin className="h-5 w-5 text-HİERA-500" />
          <h1 className="font-display text-2xl font-light">Adreslerim</h1>
        </div>
        <Link href="/hesabim/adreslerim/yeni">
          <Button variant="HİERA" size="sm" className="gap-2">
            <Plus className="h-4 w-4" /> Yeni Adres
          </Button>
        </Link>
      </div>

      {addresses.length === 0 ? (
        <div className="text-center py-20">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
          <p className="text-muted-foreground mb-4">Henüz kayıtlı adresiniz yok.</p>
          <Link href="/hesabim/adreslerim/yeni">
            <Button variant="HİERA" className="gap-2">
              <Plus className="h-4 w-4" /> İlk Adresinizi Ekleyin
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <div key={addr.id}
              className="bg-white border border-border rounded-xl p-5 hover:border-HİERA-100 transition-colors"
            >
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{addr.title}</h3>
                    {addr.isDefault && (
                      <span className="flex items-center gap-1 text-xs text-HİERA-600 bg-HİERA-50 px-2 py-0.5 rounded-full font-medium">
                        <Star className="h-3 w-3 fill-HİERA-400 text-HİERA-400" /> Varsayılan
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{addr.firstName} {addr.lastName}</p>
                  <p className="text-sm text-muted-foreground">
                    {addr.street} No:{addr.buildingNo}{addr.apartmentNo ? ` D:${addr.apartmentNo}` : ""}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {addr.district.name} / {addr.province.name}
                  </p>
                  <p className="text-sm text-muted-foreground">{addr.phone}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!addr.isDefault && (
                    <SetDefaultButton addressId={addr.id} />
                  )}
                  <Link href={`/hesabim/adreslerim/${addr.id}/duzenle`}>
                    <Button variant="outline" size="sm">Düzenle</Button>
                  </Link>
                  <DeleteAddressButton addressId={addr.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
