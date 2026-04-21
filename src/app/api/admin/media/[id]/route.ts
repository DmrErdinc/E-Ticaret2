import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteFile } from "@/lib/upload";

// GET /api/admin/media/[id]
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  const media = await prisma.media.findUnique({ where: { id: params.id } });
  if (!media) return NextResponse.json({ success: false, error: "Bulunamadı" }, { status: 404 });
  return NextResponse.json({ success: true, data: media });
}

// DELETE /api/admin/media/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  const media = await prisma.media.findUnique({ where: { id: params.id } });
  if (!media) return NextResponse.json({ success: false, error: "Medya bulunamadı" }, { status: 404 });

  // Dosyaları fiziksel sil
  await deleteFile(media.url);
  if (media.thumbUrl) await deleteFile(media.thumbUrl);

  // DB'den sil (ProductImage.mediaId SetNull ile otomatik null olur)
  await prisma.media.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true, message: "Medya silindi" });
}

