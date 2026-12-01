import { notFound } from "next/navigation";
import { BLOG_DATA } from "@/utils/helper";
import BlogDetail from "@/components/BlogDetail";

const getBlogBySlug = (slug) => BLOG_DATA.find((post) => post.slug === slug);

export function generateStaticParams() {
  return BLOG_DATA.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) return { title: "Blog not found" };
  return { title: post.title, description: post.des };
}

export default async function BlogDetailsPage({ params }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) notFound();

  return <BlogDetail post={post} />;
}
