import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { JournalArticleDetail } from "@/components/sections/journal/JournalArticleDetail";
import { FooterSection } from "@/components/sections/FooterSection";
import { FloatingActionButtons } from "@/components/floating-action-buttons";
import {
  JOURNAL_POSTS,
  getJournalPostBySlug,
  getRecentJournalPosts,
} from "@/data/journal-posts";

interface JournalArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return JOURNAL_POSTS.map((post) => ({ slug: post.id }));
}

export async function generateMetadata({
  params,
}: JournalArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getJournalPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found | Jenwey Tea Co.",
    };
  }

  return {
    title: `${post.title} | Lisa's Journal`,
    description: post.excerpt,
  };
}

async function JournalArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getJournalPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const recentPosts = getRecentJournalPosts(slug, 3);

  return <JournalArticleDetail post={post} recentPosts={recentPosts} />;
}

function JournalArticleSkeleton() {
  return (
    <section className="relative z-20 w-full flex-1 bg-white text-neutral-900 pt-6 sm:pt-10 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-12 xl:px-16">
      <div className="w-full max-w-[760px] mx-auto animate-pulse">
        <div className="h-4 w-24 bg-neutral-200 mb-8" />
        <div className="h-10 w-3/4 bg-neutral-200 mb-3" />
        <div className="h-3 w-28 bg-neutral-200 mb-7" />
        <div className="w-full aspect-[16/10] bg-neutral-200 mb-8" />
        <div className="space-y-3">
          <div className="h-4 w-full bg-neutral-200" />
          <div className="h-4 w-11/12 bg-neutral-200" />
          <div className="h-4 w-4/5 bg-neutral-200" />
        </div>
      </div>
    </section>
  );
}

export default function JournalArticlePage({
  params,
}: JournalArticlePageProps) {
  return (
    <div className="min-h-screen bg-[#131313] text-[#f5f5f5] flex flex-col selection:bg-amber-900/40 selection:text-amber-100">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <Suspense fallback={<JournalArticleSkeleton />}>
          <JournalArticleContent params={params} />
        </Suspense>
        <FooterSection showTestimonials={false} showSeal={false} />
      </main>

      <FloatingActionButtons />
    </div>
  );
}
