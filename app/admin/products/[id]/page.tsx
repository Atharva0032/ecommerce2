import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export const metadata = { title: "Edit Product" };

export default async function EditProductPage({ params }: EditProductPageProps) {
  const resolvedParams = await params;
  const product = await prisma.product.findUnique({ where: { id: resolvedParams.id } });
  if (!product) notFound();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link href="/admin/products" className="text-xs text-ink-400 hover:text-ink-950 transition-colors mb-2 block">
          ← Back to products
        </Link>
        <h1 className="font-display text-2xl text-ink-950">Edit Product</h1>
        <p className="text-sm text-ink-400 mt-1">{product.name}</p>
      </div>
      <ProductForm
        product={{
          ...product,
          price: Number(product.price),
        }}
      />
    </div>
  );
}
