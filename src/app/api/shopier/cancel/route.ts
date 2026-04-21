/**
 * /api/shopier/cancel — Ödeme başlatılamayan siparişi iptal eder
 *
 * Yalnızca PAYMENT_PENDING + PENDING durumundaki siparişler iptal edilebilir.
 * Ödeme tamamlanmış siparişler bu endpoint ile iptal edilemez.
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Oturum gerekli" }, { status: 401 });
    }

    const body = await req.json();
    const { orderId } = body as { orderId?: string };

    if (!orderId || typeof orderId !== "string") {
      return NextResponse.json({ error: "Geçersiz orderId" }, { status: 400 });
    }

    // Siparişi bul — sadece bu kullanıcının siparişi
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: session.user.id,
      },
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Sipariş bulunamadı" }, { status: 404 });
    }

    // Yalnızca PAYMENT_PENDING / PENDING durumu iptal edilebilir
    const cancellableStatuses = ["PENDING", "PAYMENT_PENDING"];
    if (!cancellableStatuses.includes(order.status)) {
      return NextResponse.json(
        { error: "Bu sipariş iptal edilemez (durum: " + order.status + ")" },
        { status: 400 }
      );
    }

    // Zaten ödendiyse iptal etme
    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ error: "Ödenmiş sipariş iptal edilemez" }, { status: 400 });
    }

    // İptal et
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED", paymentStatus: "FAILED" },
      });

      await tx.payment.updateMany({
        where: { orderId: order.id, status: { not: "PAID" } },
        data: { status: "FAILED", errorMessage: "Ödeme başlatılamadı (kullanıcı geri döndü)" },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "CANCELLED",
          note: "Shopier ödeme sayfasına geçilemedi, sipariş otomatik iptal edildi",
        },
      });
    });

    console.info("[Shopier Cancel] Sipariş iptal edildi:", orderId);

    return NextResponse.json({ success: true, message: "Sipariş iptal edildi" });
  } catch (error) {
    console.error("[Shopier Cancel] Hata:", error);
    return NextResponse.json({ error: "İptal işlemi sırasında hata oluştu" }, { status: 500 });
  }
}
