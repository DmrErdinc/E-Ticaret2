import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
}

// GET /api/admin/tags
export async function GET() {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ success: true, data: tags });
  } catch (error) {
    console.error("[Tags GET]", error);
    return NextResponse.json({ success: false, error: "Etiketler alınamadı" }, { status: 500 });
  }
}

// POST /api/admin/tags
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || !isAdmin(session.user.role)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim" }, { status: 403 });
    }

    const body = await req.json();
    const name = String(body.name ?? "").trim();
    let slug = String(body.slug ?? "").trim();

    if (!name) {
      return NextResponse.json({ success: false, error: "Etiket adı boş olamaz" }, { status: 400 });
    }

    if (!slug) {
      // Slug boşsa addan türet
      slug = name
        .toLowerCase()
        .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
        .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    // Slug benzersizliği — çakışırsa sonuna rakam ekle
    let finalSlug = slug;
    let counter = 1;
    while (await prisma.tag.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    // İsim çakışması kontrolü
    const existingByName = await prisma.tag.findUnique({ where: { name } });
    if (existingByName) {
      return NextResponse.json(
        { success: false, error: `"${name}" adında bir etiket zaten mevcut` },
        { status: 400 }
      );
    }

    const tag = await prisma.tag.create({
      data: { name, slug: finalSlug },
    });

    return NextResponse.json({
      success: true,
      data: { ...tag, _count: { products: 0 } },
    });
  } catch (error) {
    console.error("[Tags POST]", error);
    return NextResponse.json({ success: false, error: "Etiket oluşturulamadı" }, { status: 500 });
  }
}
