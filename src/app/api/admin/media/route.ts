import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteFile } from "@/lib/upload";

// GET /api/admin/media — tüm medya (pagination + arama)
export async function GET(req: NextRequest) {
  const session = await auth();
  if (
    !session?.user?.id ||
    !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)
  ) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const page = Number(searchParams.get("page") || 1);
  const pageSize = Number(searchParams.get("pageSize") || 48);

  const where = search
    ? {
        OR: [
          { originalName: { contains: search, mode: "insensitive" as const } },
          { altText: { contains: search, mode: "insensitive" as const } },
          { fileName: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [items, total] = await prisma.$transaction([
    prisma.media.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        productImages: {
          select: {
            product: { select: { id: true, name: true } },
          },
          take: 1,
        },
      },
    }),
    prisma.media.count({ where }),
  ]);

  return NextResponse.json({ success: true, data: items, total, page, pageSize });
}

// DELETE /api/admin/media — toplu silme
export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (
    !session?.user?.id ||
    !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)
  ) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const ids: string[] = Array.isArray(body.ids) ? body.ids : [];

  if (ids.length === 0) {
    return NextResponse.json({ error: "Silinecek ID yok" }, { status: 400 });
  }

  const mediaItems = await prisma.media.findMany({ where: { id: { in: ids } } });

  for (const item of mediaItems) {
    await deleteFile(item.url);
    if (item.thumbUrl) await deleteFile(item.thumbUrl);
  }

  await prisma.media.deleteMany({ where: { id: { in: ids } } });

  return NextResponse.json({ success: true, deleted: ids.length });
}
