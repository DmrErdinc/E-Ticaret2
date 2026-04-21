import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Müşteriler — HİERA Admin" };

interface Props { searchParams: { q?: string; sayfa?: string } }

const PAGE_SIZE = 25;

export default async function AdminCustomersPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const page = Number(searchParams.sayfa) || 1;
  const q = searchParams.q?.trim() || "";

  const where = {
    role: "CUSTOMER" as const,
    ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {}),
  };

  const [customers, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        isActive: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.user.count({ where }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="h-6 w-6" /> Müşteriler
        </h1>
        <p className="text-sm text-gray-500">{total} müşteri</p>
      </div>

      {/* Search */}
      <form method="get">
        <input
          name="q"
          defaultValue={q}
          placeholder="Ad veya e-posta ile ara..."
          className="w-full max-w-sm h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-HİERA-400"
        />
      </form>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Müşteri", "E-posta", "Telefon", "Sipariş", "Kayıt Tarihi", "Durum"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium">{c.name ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-500">{c.email}</td>
                    <td className="px-4 py-3 text-gray-500">{c.phone ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium">{c._count.orders} sipariş</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(c.createdAt).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={c.isActive ? "success" : "secondary"} className="text-xs">
                        {c.isActive ? "Aktif" : "Pasif"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {customers.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                {q ? `"${q}" ile eşleşen müşteri bulunamadı` : "Henüz müşteri yok"}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
