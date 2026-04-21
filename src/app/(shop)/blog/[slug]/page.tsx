import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, Eye } from "lucide-react";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await prisma.blogPost.findFirst({
    where: { slug: params.slug, isPublished: true },
    select: { title: true, metaTitle: true, metaDesc: true, excerpt: true },
  });
  if (!post) return {};
  return {
    title: post.metaTitle || `${post.title} — HİERA Blog`,
    description: post.metaDesc || post.excerpt || undefined,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await prisma.blogPost.findFirst({
    where: { slug: params.slug, isPublished: true },
    include: { category: { select: { name: true, slug: true } } },
  });

  if (!post) notFound();

  // Increment view count (fire and forget)
  prisma.blogPost.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {});

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Back */}
      <Link href="/blog"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Blog&apos;a Dön
      </Link>

      {/* Category + Date */}
      <div className="flex items-center gap-3 mb-4">
        {post.category && (
          <Link href={`/blog`} className="text-xs font-semibold text-HİERA-600 uppercase tracking-wider hover:underline">
            {post.category.name}
          </Link>
        )}
        {post.publishedAt && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {new Date(post.publishedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
          </span>
        )}
        {post.viewCount > 0 && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="h-3 w-3" />
            {post.viewCount + 1} okunma
          </span>
        )}
      </div>

      {/* Title */}
      <h1 className="font-display text-3xl md:text-4xl font-light mb-4 leading-tight">{post.title}</h1>

      {/* Excerpt */}
      {post.excerpt && (
        <p className="text-lg text-muted-foreground font-light mb-8 leading-relaxed">{post.excerpt}</p>
      )}

      {/* Cover image */}
      {post.coverImage && (
        <div className="rounded-2xl overflow-hidden mb-8">
          <Image
            src={post.coverImage}
            alt={post.title}
            width={800}
            height={450}
            className="w-full object-cover"
          />
        </div>
      )}

      {/* Content */}
      <div
        className="prose prose-neutral max-w-none prose-headings:font-display prose-headings:font-light prose-a:text-HİERA-600 prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </div>
  );
}
