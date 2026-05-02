import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import { DeleteProductButton } from "@/components/admin/delete-product-button";

export const metadata = { title: "Admin — Products" };

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-ink-950">Products</h1>
          <p className="text-sm text-ink-400 mt-1">{products.length} total</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary py-2.5 text-xs tracking-widest uppercase">
          + Add Product
        </Link>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-100">
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Product</th>
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Category</th>
                <th className="text-right px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Price</th>
                <th className="text-right px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Stock</th>
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Featured</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-ink-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-ink-100 overflow-hidden flex-shrink-0 relative">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-ink-950 line-clamp-1 max-w-xs">{product.name}</p>
                        <p className="text-xs text-ink-400 line-clamp-1 max-w-xs">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-600">{product.category}</td>
                  <td className="px-4 py-3 text-right font-medium text-ink-950">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`text-xs font-medium px-2 py-1 ${
                        product.stock === 0
                          ? "bg-red-100 text-red-700"
                          : product.stock <= 10
                            ? "bg-amber-100 text-amber-700"
                            : "bg-green-100 text-green-700"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs ${product.featured ? "text-accent font-medium" : "text-ink-300"}`}>
                      {product.featured ? "Yes" : "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-xs text-ink-500 hover:text-ink-950 transition-colors px-2 py-1 border border-ink-200 hover:border-ink-950"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton productId={product.id} productName={product.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && (
            <div className="text-center py-12">
              <p className="text-ink-400 text-sm">No products yet.</p>
              <Link href="/admin/products/new" className="text-ink-950 text-sm font-medium mt-2 inline-block hover:text-accent transition-colors">
                Add your first product →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
