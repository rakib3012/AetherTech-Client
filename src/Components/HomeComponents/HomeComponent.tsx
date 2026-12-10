import Image from "next/image";
import Link from "next/link";

import { ProductGrid } from "@/Components/StorefrontComponents/ProductGrid";
import { buttonVariants } from "@/Components/ui/button";
import { en } from "@/lib/i18n/en";
import type {
  AutomaticProductGroup,
  ProductCard,
  PublicCategoryNode,
  PublicCollection,
} from "@/lib/types/storefrontTypes";

type HomeCollection = {
  collection: PublicCollection;
  products: ProductCard[];
};

function flattenCategories(categories: PublicCategoryNode[]): PublicCategoryNode[] {
  return categories.flatMap((category) => [category, ...flattenCategories(category.children ?? [])]);
}

function CatalogSection({
  title,
  href,
  products,
}: {
  title: string;
  href: string;
  products: ProductCard[];
}) {
  if (products.length === 0) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        <Link href={href} className="min-h-11 inline-flex items-center text-sm font-medium text-primary">
          {en.home.viewAll}
        </Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}

export function HomeComponent({
  categories,
  collections,
  newArrivals,
  bestSelling,
  offers,
}: {
  categories: PublicCategoryNode[];
  collections: HomeCollection[];
  newArrivals: AutomaticProductGroup;
  bestSelling: AutomaticProductGroup;
  offers: AutomaticProductGroup;
}) {
  const categoryChips = flattenCategories(categories).slice(0, 10);

  return (
    <div className="space-y-10 py-6 sm:space-y-14 sm:py-10">
      <section className="rounded-2xl bg-primary/5 px-5 py-10 sm:px-10 sm:py-14">
        <div className="max-w-3xl space-y-5">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{en.home.title}</h1>
          <p className="text-base text-muted-foreground sm:text-lg">{en.home.subtitle}</p>
          <Link href="/shop" className={buttonVariants({ variant: "default", size: "lg" })}>
            {en.home.browseCta}
          </Link>
        </div>
      </section>

      {categoryChips.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{en.home.categoryHeading}</h2>
          <nav aria-label={en.home.categoryHeading} className="flex gap-3 overflow-x-auto pb-2">
            {categoryChips.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${encodeURIComponent(category.slug)}`}
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border bg-card px-4 text-sm font-medium hover:border-primary hover:text-primary"
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </section>
      ) : null}

      <CatalogSection
        title={newArrivals.title || en.home.newArrivalsHeading}
        href="/shop?sort=newest"
        products={newArrivals.items}
      />
      <CatalogSection
        title={bestSelling.title || en.home.bestSellingHeading}
        href="/shop?sort=popular"
        products={bestSelling.items}
      />
      <CatalogSection
        title={offers.title || en.home.offersHeading}
        href="/offers"
        products={offers.items}
      />

      {collections.length > 0 ? (
        <section className="space-y-6">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{en.home.collectionHeading}</h2>
          <div className="space-y-10">
            {collections.map(({ collection, products }) => (
              <section key={collection.id} className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold sm:text-xl">{collection.name}</h3>
                    {collection.description ? (
                      <p className="text-sm text-muted-foreground">{collection.description}</p>
                    ) : null}
                  </div>
                  <Link
                    href={`/collections/${encodeURIComponent(collection.slug)}`}
                    className="min-h-11 inline-flex shrink-0 items-center text-sm font-medium text-primary"
                  >
                    {en.home.viewCollection}
                  </Link>
                </div>
                {collection.banner_url ? (
                  <Link
                    href={`/collections/${encodeURIComponent(collection.slug)}`}
                    aria-label={`${en.home.viewCollection}: ${collection.name}`}
                    className="relative block aspect-[16/5] overflow-hidden rounded-xl bg-muted"
                  >
                    <Image
                      src={collection.banner_url}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 1200px"
                      className="object-cover"
                    />
                  </Link>
                ) : null}
                <ProductGrid products={products} />
              </section>
            ))}
          </div>
        </section>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-5 py-8 text-center text-sm text-muted-foreground">
          {en.home.noCollections}
        </p>
      )}
    </div>
  );
}
