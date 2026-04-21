import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();

  try {
    // DB ping
    await prisma.$queryRaw`SELECT 1`;
    const dbMs = Date.now() - start;

    // Toplam sipariş sayısı (gerçek DB yükü test)
    const orderCount = await prisma.order.count().catch(() => null);

    return NextResponse.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: {
        status: "connected",
        responseMs: dbMs,
      },
      meta: {
        orders: orderCount,
        nodeVersion: process.version,
        env: process.env.NODE_ENV,
      },
    });
  } catch (error) {
    console.error("[Health] DB bağlantısı başarısız:", error);
    return NextResponse.json(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        database: {
          status: "disconnected",
          error: String(error),
        },
      },
      { status: 503 }
    );
  }
}
