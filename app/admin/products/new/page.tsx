import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Add Product" };

export default function NewProductPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link href="/admin/products" className="text-xs text-ink-400 hover:text-ink-950 transition-colors mb-2 block">
          ← Back to products
        </Link>
        <h1 className="font-display text-2xl text-ink-950">Add Product</h1>
      </div>
      <ProductForm />
    </div>
  );
}
