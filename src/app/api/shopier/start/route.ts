/**
 * /api/shopier/start — Shopier ödeme parametrelerini güvenli üretir
 *
 * ÖNEMLİ GÜVENLİK NOKTALARI:
 * - Sadece oturum sahibi kendi siparişini başlatabilir
 * - Sadece PAYMENT_PENDING + PENDING durumundaki siparişler başlatılır
 * - website_index ve API bilgileri admin settings'ten okunur
 * - Fiyat client'tan alınmaz, DB'den çekilir
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildShopierParams, getShopierWebsiteIndex } from "@/lib/shopier";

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

    // ─── Siparişi çek — sadece bu kullanıcının siparişi olmalı ──────────
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: session.user.id,
      },
      include: {
        items: { take: 3 },
        user: true,
        shippingAddress: {
          include: {
            province: true,
            district: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Sipariş bulunamadı" }, { status: 404 });
    }

    // ─── Ödeme yöntemi kontrolü ─────────────────────────────────────────
    if (order.paymentMethod !== "CREDIT_CARD") {
      return NextResponse.json(
        { error: "Bu sipariş kredi kartı ile ödenmez" },
        { status: 400 }
      );
    }

    // ─── Sipariş durumu kontrolü — cancelled/teslim edilmiş başlatılamaz
    const allowedStatuses = ["PENDING", "PAYMENT_PENDING"];
    if (!allowedStatuses.includes(order.status)) {
      return NextResponse.json(
        { error: `Bu sipariş için ödeme başlatılamaz (durum: ${order.status})` },
        { status: 400 }
      );
    }

    // Zaten ödendi mi?
    if (order.paymentStatus === "PAID") {
      return NextResponse.json(
        { error: "Bu sipariş zaten ödenmiş" },
        { status: 400 }
      );
    }

    // ─── Kullanıcı bilgileri ────────────────────────────────────────────
    const fullName = (session.user.name ?? "").trim();
    const nameParts = fullName.split(/\s+/);
    const firstName = nameParts[0] || "Müşteri";
    const lastName = nameParts.slice(1).join(" ") || "-";

    // ─── Adres bilgileri ────────────────────────────────────────────────
    const addr = order.shippingAddress;
    let addressLine = "Belirtilmedi";
    let city = "İstanbul";
    let postcode = "00000";
    let phone = "5000000000";

    if (addr) {
      addressLine = [
        addr.street,
        addr.buildingNo ? `No: ${addr.buildingNo}` : "",
        addr.apartmentNo ? `Daire: ${addr.apartmentNo}` : "",
      ]
        .filter(Boolean)
        .join(" ");
      city = addr.province?.name || "İstanbul";
      postcode = addr.postalCode || "00000";
      phone = addr.phone || phone;
    } else if (order.shippingAddressJson) {
      const snap = order.shippingAddressJson as Record<string, unknown>;
      const prov = snap.province as Record<string, unknown> | undefined;
      addressLine = String(snap.street || "Belirtilmedi");
      city = String(prov?.name || snap.city || "İstanbul");
      postcode = String(snap.postalCode || "00000");
      phone = String(snap.phone || snap.buyerPhone || phone);
    }

    // User modelinde phone olabilir
    const userPhone =
      (order.user as unknown as Record<string, unknown>)?.phone as string | undefined;
    if (userPhone) phone = userPhone;

    // ─── Admin settings'ten website_index ──────────────────────────────
    const websiteIndex = await getShopierWebsiteIndex();

    // ─── Ürün adı (ilk 3 ürün) ─────────────────────────────────────────
    const productName =
      order.items.length > 0
        ? order.items
            .slice(0, 3)
            .map((i) => `${i.productName}${i.variantName ? ` (${i.variantName})` : ""}`)
            .join(", ")
        : `HİERA Sipariş #${order.orderNumber}`;

    // ─── Fiyat — kesinlikle DB'den ─────────────────────────────────────
    const totalAmount = Number(order.total);

    if (totalAmount <= 0) {
      return NextResponse.json(
        { error: "Geçersiz sipariş tutarı" },
        { status: 400 }
      );
    }

    // ─── Shopier form parametrelerini üret ─────────────────────────────
    const params = await buildShopierParams({
      orderId: order.orderNumber,   // platform_order_id = orderNumber
      totalAmount,
      buyerName: firstName,
      buyerSurname: lastName,
      buyerEmail: session.user.email ?? order.user?.email ?? "musteri@hiera.com.tr",
      buyerPhone: phone,
      address: addressLine,
      city,
      country: "Turkey",
      postcode,
      productName,
      websiteIndex,
    });

    console.info("[Shopier Start] Sipariş:", order.orderNumber, "Total:", totalAmount);

    return NextResponse.json({ success: true, params });
  } catch (error) {
    console.error("[Shopier Start] Hata:", error);
    return NextResponse.json({ error: "Ödeme başlatılırken hata oluştu" }, { status: 500 });
  }
}
