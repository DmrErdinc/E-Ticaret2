import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

function isAdmin(role?: string | null) {
  return role && ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
}

// PATCH /api/admin/profile/password — Şifre değiştir
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || !isAdmin(session.user.role)) {
      return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 401 });
    }

    const body = await req.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ success: false, error: "Şifre alanları boş olamaz" }, { status: 400 });
    }

    if (newPassword.length < 8) {
      return NextResponse.json({ success: false, error: "Yeni şifre en az 8 karakter olmalı" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    });

    if (!user?.password) {
      return NextResponse.json(
        { success: false, error: "Bu hesap için şifre yönetimi mevcut değil (OAuth ile giriş)" },
        { status: 400 }
      );
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return NextResponse.json({ success: false, error: "Mevcut şifre yanlış" }, { status: 400 });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: newHash },
    });

    return NextResponse.json({ success: true, message: "Şifre değiştirildi" });
  } catch (error) {
    console.error("[Admin Password PATCH]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
