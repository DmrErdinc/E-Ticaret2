import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isAdmin(role?: string | null) {
  return role && ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
}

// PATCH /api/admin/profile — Ad ve avatar güncelle
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || !isAdmin(session.user.role)) {
      return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 401 });
    }

    const body = await req.json();
    const { name, image } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, error: "İsim boş olamaz" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name.trim(),
        image: image ?? null,
      },
    });

    return NextResponse.json({ success: true, message: "Profil güncellendi" });
  } catch (error) {
    console.error("[Admin Profile PATCH]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
