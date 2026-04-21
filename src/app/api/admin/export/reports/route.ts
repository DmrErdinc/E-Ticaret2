import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Bekliyor",
  PAYMENT_PENDING: "Ödeme Bekleniyor",
  PAYMENT_RECEIVED: "Ödeme Alındı",
  PREPARING: "Hazırlanıyor",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal",
  RETURN_REQUESTED: "İade Talebi",
  RETURNED: "İade",
};

function formatDate(d: Date) {
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

function formatMoney(n: number) {
  return n.toFixed(2).replace(".", ",") + " TL";
}

function escapeCsv(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") ?? "overview";
    const month = searchParams.get("month");

    const now = new Date();

    if (type === "products") {
      // En çok satan ürünler
      const topProducts = await prisma.orderItem.groupBy({
        by: ["productId", "productName"],
        _sum: { quantity: true, totalPrice: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 100,
      });

      const headers = ["Sıra", "Ürün Adı", "Toplam Adet", "Toplam Ciro"];
      const rows = topProducts.map((p, i) => [
        escapeCsv(i + 1),
        escapeCsv(p.productName),
        escapeCsv(p._sum?.quantity ?? 0),
        escapeCsv(formatMoney(Number(p._sum?.totalPrice ?? 0))),
      ]);

      const BOM = "\uFEFF";
      const csv = BOM + [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\r\n");

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="en_cok_satanlar_${now.toISOString().slice(0, 10)}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // Özet rapor
    let startOfMonth: Date;
    let endOfMonth: Date;

    if (month) {
      const [y, m] = month.split("-").map(Number);
      startOfMonth = new Date(y, m - 1, 1);
      endOfMonth = new Date(y, m, 0, 23, 59, 59, 999);
    } else {
      startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const [revenuePaid, revenueByStatus, orderCount, customerCount, ordersByStatus, allOrders] =
      await Promise.all([
        prisma.order.aggregate({
          where: { paymentStatus: "PAID", createdAt: { gte: startOfMonth, lte: endOfMonth } },
          _sum: { total: true },
        }),
        prisma.order.aggregate({
          where: {
            status: { in: ["PAYMENT_RECEIVED", "PREPARING", "SHIPPED", "DELIVERED"] as never[] },
            createdAt: { gte: startOfMonth, lte: endOfMonth },
          },
          _sum: { total: true },
        }),
        prisma.order.count({ where: { createdAt: { gte: startOfMonth, lte: endOfMonth } } }),
        prisma.user.count({ where: { role: "CUSTOMER" } }),
        prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
        prisma.order.findMany({
          where: {
            paymentStatus: "PAID",
            createdAt: { gte: startOfMonth, lte: endOfMonth },
          },
          select: { orderNumber: true, total: true, createdAt: true, paymentMethod: true, status: true },
          orderBy: { createdAt: "desc" },
          take: 5000,
        }),
      ]);

    const revenue = Math.max(
      Number(revenuePaid._sum.total ?? 0),
      Number(revenueByStatus._sum.total ?? 0)
    );

    const period = month ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    // Özet bölümü
    const summaryLines = [
      `HİERA Rapor - ${period}`,
      `Oluşturulma Tarihi;${formatDate(now)}`,
      ``,
      `=== DÖNEM ÖZETİ ===`,
      `Dönem Geliri;${formatMoney(revenue)}`,
      `Sipariş Sayısı;${orderCount}`,
      `Toplam Müşteri;${customerCount}`,
      ``,
      `=== SİPARİŞ DURUMLARI ===`,
      `Durum;Adet`,
      ...ordersByStatus.map((s) => `${escapeCsv(STATUS_LABELS[s.status] ?? s.status)};${s._count._all}`),
      ``,
      `=== ÖDEMESI ALINAN SİPARİŞLER ===`,
      `Sipariş No;Tarih;Tutar;Durum`,
      ...allOrders.map((o) =>
        `${escapeCsv(o.orderNumber)};${escapeCsv(formatDate(o.createdAt))};${escapeCsv(formatMoney(Number(o.total)))};${escapeCsv(STATUS_LABELS[o.status] ?? o.status)}`
      ),
    ];

    const BOM = "\uFEFF";
    const csv = BOM + summaryLines.join("\r\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="rapor_${period}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[Export Reports]", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
