import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductCard } from "@/components/product/product-card";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const product = await prisma.product.findUnique({ where: { id: resolvedParams.id } });
  if (!product) return { title: "Product Not Found" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const product = await prisma.product.findUnique({ where: { id: resolvedParams.id } });
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: {
      category: product.category,
      id: { not: product.id },
    },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  const p = { ...product, price: Number(product.price) };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-ink-400 mb-8 flex items-center gap-2">
        <a href="/" className="hover:text-ink-950 transition-colors">Home</a>
        <span>/</span>
        <a href="/products" className="hover:text-ink-950 transition-colors">Products</a>
        <span>/</span>
        <span className="text-ink-700">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        {/* Image */}
        <div className="relative aspect-square bg-ink-100 overflow-hidden">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
          {product.featured && (
            <span className="absolute top-4 left-4 bg-accent text-white text-[10px] font-medium tracking-wider uppercase px-2.5 py-1">
              Featured
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-2">
            <span className="text-xs font-medium tracking-widest uppercase text-ink-400">
              {product.category}
            </span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl text-ink-950 mb-4 leading-tight">
            {product.name}
          </h1>
          <p className="text-2xl font-semibold text-ink-950 mb-6">
            {formatPrice(Number(product.price))}
          </p>

          <div className="border-t border-b border-ink-100 py-6 mb-6">
            <p className="text-ink-600 text-sm leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Stock indicator */}
          <div className="mb-6">
            {product.stock > 10 ? (
              <p className="text-sm text-green-700">
                <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2" />
                In stock ({product.stock} available)
              </p>
            ) : product.stock > 0 ? (
              <p className="text-sm text-amber-700">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mr-2" />
                Only {product.stock} left
              </p>
            ) : (
              <p className="text-sm text-red-600">
                <span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-2" />
                Out of stock
              </p>
            )}
          </div>

          <AddToCartButton product={p} />

          {/* Features */}
          <div className="mt-8 grid grid-cols-2 gap-4 text-xs text-ink-500">
            {[
              { icon: "🚚", text: "Free shipping over $100" },
              { icon: "↩️", text: "30-day returns" },
              { icon: "🔒", text: "Secure checkout" },
              { icon: "⭐", text: "Quality guaranteed" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-2">
                <span>{icon}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl text-ink-950 mb-6">
            More from {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((rp) => (
              <ProductCard
                key={rp.id}
                product={{ ...rp, price: Number(rp.price) }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
