/**
 * İyzico entegrasyonu devre dışı bırakıldı.
 * Bu proje Shopier ödeme sistemi kullanmaktadır.
 * Callback: /api/shopier/callback
 */
import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { success: false, error: "İyzico entegrasyonu aktif değil. Shopier kullanılmaktadır." },
    { status: 410 }
  );
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "İyzico entegrasyonu aktif değil. Shopier kullanılmaktadır." },
    { status: 410 }
  );
}
