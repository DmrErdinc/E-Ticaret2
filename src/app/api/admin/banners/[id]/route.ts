import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

// PATCH /api/admin/banners/[id]
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  const body = await req.json();
  const updated = await prisma.banner.update({
    where: { id: params.id },
    data: {
      ...(body.title !== undefined && { title: body.title || null }),
      ...(body.subtitle !== undefined && { subtitle: body.subtitle || null }),
      ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }),
      ...(body.linkUrl !== undefined && { linkUrl: body.linkUrl || null }),
      ...(body.buttonText !== undefined && { buttonText: body.buttonText || null }),
      ...(body.position !== undefined && { position: body.position }),
      ...(body.isActive !== undefined && { isActive: body.isActive }),
      ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/bannerlar");

  return NextResponse.json({ success: true, data: updated });
}

// DELETE /api/admin/banners/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  await prisma.banner.delete({ where: { id: params.id } });

  revalidatePath("/");
  revalidatePath("/admin/bannerlar");

  return NextResponse.json({ success: true });
}
