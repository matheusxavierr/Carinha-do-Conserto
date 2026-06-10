import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { getCaseStyleBySlug } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getCaseStyleBySlug(slug);
  return { title: product?.title || "Capinha" };
}

export default async function ProductPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const product = await getCaseStyleBySlug(slug);
  if (!product) notFound();

  return (
    <ProductView
      product={product}
      phoneModel={String(query.modelo || "")}
      brand={String(query.marca || "")}
    />
  );
}
