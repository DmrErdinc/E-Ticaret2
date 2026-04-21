import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StaticPageEditor } from "../_components/static-page-editor";

interface Props { params: { slug: string } }

export const metadata: Metadata = { title: "Sayfa Düzenle — HİERA Admin" };

const PAGE_TITLES: Record<string, string> = {
  "hakkimizda": "Hakkımızda",
  "gizlilik-politikasi": "Gizlilik Politikası",
  "kullanim-kosullari": "Kullanım Koşulları",
  "iade-politikasi": "İade & Değişim",
  "kargo-bilgileri": "Kargo Bilgileri",
  "sss": "Sıkça Sorulan Sorular",
};

export default async function EditStaticPagePage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const page = await prisma.staticPage.findUnique({
    where: { slug: params.slug },
  });

  const defaultTitle = PAGE_TITLES[params.slug] ?? params.slug;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {page?.title ?? defaultTitle}
        </h1>
        <p className="text-sm text-gray-500">/{params.slug}</p>
      </div>
      <StaticPageEditor
        slug={params.slug}
        initialData={{
          title: page?.title ?? defaultTitle,
          content: page?.content ?? "",
          metaTitle: page?.metaTitle ?? "",
          metaDesc: page?.metaDesc ?? "",
          isActive: page?.isActive ?? false,
        }}
      />
    </div>
  );
}
