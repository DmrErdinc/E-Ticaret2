import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadImage } from "@/lib/upload";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

// Yükleme yapabilecek roller
const ALLOWED_UPLOAD_ROLES: UserRole[] = [
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.EDITOR,
];

export async function POST(req: NextRequest) {
  const session = await auth();

  // Kimlik doğrulama
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  // Rol kontrolü — sadece admin/editor yükleyebilir
  const userRole = session.user.role as UserRole | undefined;
  if (!userRole || !ALLOWED_UPLOAD_ROLES.includes(userRole)) {
    return NextResponse.json(
      { error: "Bu işlem için yetkiniz yok" },
      { status: 403 }
    );
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const subDir = (formData.get("subDir") as string) || "general";

    // subDir path traversal koruması
    const safeSubDir = subDir.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 50) || "general";

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "Dosya bulunamadı" }, { status: 400 });
    }

    // Maksimum dosya sayısı
    if (files.length > 20) {
      return NextResponse.json(
        { error: "Tek seferde en fazla 20 dosya yüklenebilir" },
        { status: 400 }
      );
    }

    const results = [];

    for (const file of files) {
      const result = await uploadImage(file, safeSubDir);

      // Medya kütüphanesine kaydet
      const media = await prisma.media.create({
        data: {
          fileName: result.fileName,
          originalName: result.originalName,
          mimeType: result.mimeType,
          size: result.size,
          url: result.url,
          thumbUrl: result.thumbUrl,
          width: result.width,
          height: result.height,
          uploadedById: session.user.id,
        },
      });

      results.push({
        id: media.id,
        url: result.url,
        thumbUrl: result.thumbUrl,
        fileName: result.fileName,
        originalName: result.originalName,
        width: result.width,
        height: result.height,
      });
    }

    return NextResponse.json({ success: true, files: results });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Dosya yükleme hatası";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
