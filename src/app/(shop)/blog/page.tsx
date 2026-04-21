import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { PenLine, Calendar, Eye } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog — HİERA",
  description: "HİERA'nın moda dünyasından haberler, stil ipuçları ve ilham yazıları.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    include: { category: { select: { name: true, slug: true } } },
    orderBy: { publishedAt: "desc" },
    take: 20,
  });

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-5xl">
      {/* Header */}
      <div className="text-center mb-12">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-HİERA-500 mb-3">
          <PenLine className="inline h-3.5 w-3.5 mr-1.5" />
          Stil & Moda
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-light mb-3">Blog</h1>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">
          Moda dünyasından haberler, stil tavsiyeleri ve koleksiyon hikayeleri.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20">
          <PenLine className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
          <p className="text-muted-foreground">Henüz blog yazısı yayınlanmamış.</p>
          <p className="text-sm text-muted-foreground mt-1">Yakında içerikler burada yayınlanacak.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group block bg-white border border-border rounded-2xl overflow-hidden hover:shadow-md hover:border-HİERA-200 transition-all"
            >
              {/* Cover image */}
              <div className="aspect-[16/9] overflow-hidden bg-cream-50">
                {post.coverImage ? (
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    width={400}
                    height={225}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PenLine className="h-8 w-8 text-muted-foreground/20" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-5">
                {post.category && (
                  <span className="text-xs font-semibold text-HİERA-600 uppercase tracking-wider">
                    {post.category.name}
                  </span>
                )}
                <h2 className="font-display text-lg font-light mt-1.5 mb-2 line-clamp-2 group-hover:text-HİERA-700 transition-colors">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{post.excerpt}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {post.publishedAt && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(post.publishedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}
                    </span>
                  )}
                  {post.viewCount > 0 && (
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {post.viewCount}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
