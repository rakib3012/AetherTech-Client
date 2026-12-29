import { ProductCard } from "@/Components/StorefrontComponents/ProductCard";
import type { ProductCard as ProductCardData } from "@/lib/types/storefrontTypes";

export function ProductGrid({
  products,
  columns = 4,
  emptyTitle = "No products found",
  emptyDescription = "Try changing or clearing your filters.",
}: {
  products: ProductCardData[];
  columns?: 3 | 4;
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

  const gridClassName =
    columns === 3
      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      : "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4";

  return (
    <ul className={gridClassName}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} priority={index === 0} />
        </li>
      ))}
    </ul>
  );
}
