import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product/product-card";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: { featured: true },
    orderBy: { createdAt: "desc" },
    take: 4,
  });
}

async function getCategories() {
  const categories = await prisma.product.groupBy({
    by: ["category"],
    _count: { id: true },
  });
  return categories;
}

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative bg-ink-950 text-white overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/30 via-transparent to-ink-800" />
            {/* Geometric grid lines */}
            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.3em] uppercase text-accent mb-6">
                New Collection
              </p>
              <h1 className="font-display text-5xl md:text-7xl font-normal leading-[1.05] text-white mb-6">
                Crafted for
                <br />
                <em className="text-accent not-italic">those who</em>
                <br />
                know quality.
              </h1>
              <p className="text-ink-300 text-lg leading-relaxed mb-10 max-w-lg">
                Discover our curated selection of premium products — each piece selected for craftsmanship, durability, and timeless design.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/products" className="btn-primary bg-white text-ink-950 hover:bg-ink-100 px-8 py-4 text-sm tracking-widest uppercase">
                  Shop Now
                </Link>
                <Link href="/products?category=featured" className="btn-secondary border-white text-white hover:bg-white hover:text-ink-950 px-8 py-4 text-sm tracking-widest uppercase">
                  Explore
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="font-display text-2xl text-ink-950">Shop by Category</h2>
              <Link href="/products" className="text-sm text-ink-500 hover:text-ink-950 transition-colors">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {categories.map(({ category, _count }) => (
                <Link
                  key={category}
                  href={`/products?category=${encodeURIComponent(category)}`}
                  className="group relative bg-ink-50 hover:bg-ink-950 transition-colors duration-300 p-6 flex flex-col items-center justify-center text-center aspect-square"
                >
                  <span className="font-display text-sm text-ink-700 group-hover:text-white transition-colors">
                    {category}
                  </span>
                  <span className="text-xs text-ink-400 group-hover:text-ink-400 mt-1 transition-colors">
                    {_count.id} items
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        {featured.length > 0 && (
          <section className="py-16 bg-ink-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-baseline justify-between mb-8">
                <div>
                  <p className="text-xs font-medium tracking-[0.2em] uppercase text-accent mb-2">
                    Handpicked
                  </p>
                  <h2 className="font-display text-2xl text-ink-950">Featured Products</h2>
                </div>
                <Link href="/products" className="text-sm text-ink-500 hover:text-ink-950 transition-colors">
                  View all →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featured.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      ...product,
                      price: Number(product.price),
                    }}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA Banner */}
        <section className="py-20 bg-white border-t border-ink-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-medium tracking-[0.3em] uppercase text-accent mb-4">
              Free shipping over $100
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-ink-950 mb-4">
              Start building your collection
            </h2>
            <p className="text-ink-500 mb-8 max-w-md mx-auto">
              Every product is curated with care. Easy returns, secure checkout, and exceptional quality.
            </p>
            <Link href="/signup" className="btn-primary px-10 py-4 text-sm tracking-widest uppercase">
              Create Account
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
