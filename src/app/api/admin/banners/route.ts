import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

// POST /api/admin/banners
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.imageUrl) {
    return NextResponse.json({ success: false, error: "Görsel URL zorunludur" }, { status: 400 });
  }

  const banner = await prisma.banner.create({
    data: {
      title: body.title || null,
      subtitle: body.subtitle || null,
      imageUrl: body.imageUrl,
      linkUrl: body.linkUrl || null,
      buttonText: body.buttonText || null,
      position: body.position ?? "HOMEPAGE_HERO",
      isActive: body.isActive ?? true,
      sortOrder: body.sortOrder ?? 0,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/bannerlar");

  return NextResponse.json({ success: true, data: banner });
}
