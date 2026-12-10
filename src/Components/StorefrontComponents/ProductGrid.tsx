import { ProductCard } from "@/Components/StorefrontComponents/ProductCard";
import { en } from "@/lib/i18n/en";
import type { ProductCard as ProductCardData } from "@/lib/types/storefrontTypes";

export function ProductGrid({
  products,
  emptyTitle = en.catalog.emptyTitle,
  emptyDescription = en.catalog.emptyDescription,
}: {
  products: ProductCardData[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-5 py-12 text-center">
        <h2 className="text-lg font-semibold">{emptyTitle}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
