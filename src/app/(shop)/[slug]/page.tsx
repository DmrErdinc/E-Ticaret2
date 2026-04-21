import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FileText } from "lucide-react";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await prisma.staticPage.findFirst({
    where: { slug: params.slug, isActive: true },
    select: { title: true, metaTitle: true, metaDesc: true },
  });
  if (!page) return {};
  return {
    title: page.metaTitle || `${page.title} — HİERA`,
    description: page.metaDesc || undefined,
  };
}

export async function generateStaticParams() {
  const pages = await prisma.staticPage.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return pages.map((p) => ({ slug: p.slug }));
}

export default async function StaticPageRoute({ params }: Props) {
  const page = await prisma.staticPage.findFirst({
    where: { slug: params.slug, isActive: true },
  });

  if (!page) notFound();

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <a href="/" className="hover:text-foreground transition-colors">Anasayfa</a>
          <span>/</span>
          <span>{page.title}</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-HİERA-50">
            <FileText className="h-5 w-5 text-HİERA-500" />
          </div>
          <h1 className="font-display text-3xl font-light">{page.title}</h1>
        </div>
        <p className="text-xs text-muted-foreground">
          Son güncelleme: {new Date(page.updatedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Content */}
      <div
        className="prose prose-sm prose-neutral max-w-none prose-headings:font-display prose-headings:font-light prose-a:text-HİERA-600 prose-a:no-underline hover:prose-a:underline"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </div>
  );
}
