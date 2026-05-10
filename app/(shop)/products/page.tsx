import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product/product-card";
import { ProductFilters } from "@/components/product/product-filters";
import { Pagination } from "@/components/ui/pagination";
import { productFiltersSchema } from "@/lib/validations";
import { Prisma } from "@prisma/client";

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

async function getProducts(searchParams: Awaited<ProductsPageProps["searchParams"]>) {
  const parsed = productFiltersSchema.parse({
    ...searchParams,
    page: searchParams.page ?? "1",
    limit: "12",
  });

  const where: Prisma.ProductWhereInput = {};

  if (parsed.search) {
    where.OR = [
      { name: { contains: parsed.search, mode: "insensitive" } },
      { description: { contains: parsed.search, mode: "insensitive" } },
      { category: { contains: parsed.search, mode: "insensitive" } },
    ];
  }

  if (parsed.category && parsed.category !== "all") {
    where.category = { equals: parsed.category, mode: "insensitive" };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    parsed.sort === "price_asc"
      ? { price: "asc" }
      : parsed.sort === "price_desc"
        ? { price: "desc" }
        : parsed.sort === "name"
          ? { name: "asc" }
          : { createdAt: "desc" };

  const skip = (parsed.page - 1) * parsed.limit;

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy, skip, take: parsed.limit }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    total,
    page: parsed.page,
    limit: parsed.limit,
    totalPages: Math.ceil(total / parsed.limit),
  };
}

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolvedSearchParams = await searchParams;
  const { products, total, page, totalPages } = await getProducts(resolvedSearchParams);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl text-ink-950 mb-1">Products</h1>
        <p className="text-sm text-ink-400">{total} items</p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar filters */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-24">
            <Suspense fallback={null}>
              <ProductFilters />
            </Suspense>
          </div>
        </aside>

        {/* Mobile filters — above grid */}
        <div className="flex-1 min-w-0">
          <div className="lg:hidden mb-6">
            <Suspense fallback={null}>
              <ProductFilters />
            </Suspense>
          </div>

          {/* Product grid */}
          {products.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-display text-2xl text-ink-300 mb-2">No products found</p>
              <p className="text-sm text-ink-400">Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{ ...product, price: Number(product.price) }}
                />
              ))}
            </div>
          )}

          <Suspense fallback={null}>
            <Pagination page={page} totalPages={totalPages} total={total} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
