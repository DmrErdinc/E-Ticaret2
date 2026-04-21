import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Bekliyor",
  PAYMENT_PENDING: "Ödeme Bekleniyor",
  PAYMENT_RECEIVED: "Ödeme Alındı",
  PREPARING: "Hazırlanıyor",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
  RETURN_REQUESTED: "İade Talebi",
  RETURNED: "İade Edildi",
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CREDIT_CARD: "Kredi Kartı",
  BANK_TRANSFER: "Havale/EFT",
  CASH_ON_DELIVERY: "Kapıda Ödeme",
  SHOPIER: "Shopier",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "Bekliyor",
  UNPAID: "Ödenmedi",
  PAID: "Ödendi",
  FAILED: "Başarısız",
  REFUNDED: "İade",
};

function formatDate(d: Date) {
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${year} ${hours}:${minutes}`;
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
    const statusFilter = searchParams.get("status");
    const dateFrom = searchParams.get("from");
    const dateTo = searchParams.get("to");

    const where: Prisma.OrderWhereInput = {};
    if (statusFilter) {
      where.status = statusFilter as Prisma.OrderWhereInput["status"];
    }
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) {
        (where.createdAt as Prisma.DateTimeFilter).gte = new Date(dateFrom);
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        (where.createdAt as Prisma.DateTimeFilter).lte = to;
      }
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        user: { select: { name: true, email: true, phone: true } },
        items: { select: { productName: true, quantity: true, unitPrice: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10000,
    });

    const headers = [
      "Sipariş No",
      "Tarih",
      "Müşteri Adı",
      "E-posta",
      "Telefon",
      "Durum",
      "Ödeme Yöntemi",
      "Ödeme Durumu",
      "Ara Toplam",
      "Kargo",
      "İndirim",
      "Kapıda Ödeme",
      "Toplam",
      "Ürünler",
    ];

    const rows = orders.map((o) => [
      escapeCsv(o.orderNumber),
      escapeCsv(formatDate(o.createdAt)),
      escapeCsv(o.user?.name ?? "Misafir"),
      escapeCsv(o.user?.email ?? ""),
      escapeCsv(o.user?.phone ?? ""),
      escapeCsv(STATUS_LABELS[o.status] ?? o.status),
      escapeCsv(PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod),
      escapeCsv(PAYMENT_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus),
      escapeCsv(formatMoney(Number(o.subtotal))),
      escapeCsv(formatMoney(Number(o.shippingAmount))),
      escapeCsv(formatMoney(Number(o.discountAmount))),
      escapeCsv(formatMoney(Number(o.codAmount ?? 0))),
      escapeCsv(formatMoney(Number(o.total))),
      escapeCsv(o.items.map((i) => `${i.productName} x${i.quantity}`).join(" | ")),
    ]);

    // UTF-8 BOM (Excel Türkçe açılımı için zorunlu)
    const BOM = "\uFEFF";
    const csvLines = [headers.join(";"), ...rows.map((r) => r.join(";"))];
    const csv = BOM + csvLines.join("\r\n");

    const filename = `siparisler_${new Date().toISOString().slice(0, 10)}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[Export Orders]", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
