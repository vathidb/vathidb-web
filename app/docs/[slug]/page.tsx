import { notFound } from "next/navigation";
import { DocArticle } from "@/components/docs/DocArticle";
import { docs } from "@/data/docs";
import { docMetadata, findDoc } from "@/lib/docs";

export const dynamicParams = false;

export function generateStaticParams() {
  return docs.filter((d) => d.slug).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/[slug]">) {
  const page = findDoc((await params).slug);
  return page ? docMetadata(page) : {};
}

export default async function Doc({ params }: PageProps<"/docs/[slug]">) {
  const page = findDoc((await params).slug);
  if (!page) notFound();
  return <DocArticle page={page} />;
}
