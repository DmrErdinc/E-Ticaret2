import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

// PATCH /api/admin/brands/[id]
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  const body = await req.json();
  const updated = await prisma.brand.update({
    where: { id: params.id },
    data: { name: body.name, slug: body.slug },
  });

  return NextResponse.json({ success: true, data: updated });
}

// DELETE /api/admin/brands/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  // Markaya bağlı ürünler varsa önce null'a al
  await prisma.product.updateMany({
    where: { brandId: params.id },
    data: { brandId: null },
  });

  await prisma.brand.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
