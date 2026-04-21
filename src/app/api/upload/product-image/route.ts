import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadImage } from "@/lib/upload";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (
    !session?.user?.id ||
    !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role)
  ) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const productId = formData.get("productId") as string | null;
    const altText = (formData.get("altText") as string) || null;

    if (!file) {
      return NextResponse.json({ error: "Dosya bulunamadı" }, { status: 400 });
    }
    if (!productId) {
      return NextResponse.json(
        { error: "productId zorunludur" },
        { status: 400 }
      );
    }

    // Dosyayı diske kaydet ve WebP'ye çevir
    const result = await uploadImage(file, "products");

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

    // İlk görsel mi? → kapak
    const existingCover = await prisma.productImage.findFirst({
      where: { productId, isCover: true },
    });
    const maxOrder = await prisma.productImage.aggregate({
      where: { productId },
      _max: { sortOrder: true },
    });

    // Ürün görseline bağla
    const productImage = await prisma.productImage.create({
      data: {
        productId,
        mediaId: media.id,
        url: result.url,
        thumbUrl: result.thumbUrl,
        altText,
        isCover: !existingCover,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: productImage.id,
        mediaId: media.id,
        url: result.url,
        thumbUrl: result.thumbUrl,
        isCover: productImage.isCover,
        sortOrder: productImage.sortOrder,
        altText,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Dosya yükleme hatası";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
