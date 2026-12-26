"use client";

import Image from "next/image";
import { useState } from "react";

import { en } from "@/lib/i18n/en";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";

type ProductImages = NonNullable<PublicProductDetail["images"]>;

export function ProductGallery({
  images,
  productName,
}: {
  images: ProductImages;
  productName: string;
}) {
  const [selectedImage, setSelectedImage] = useState(0);
  const currentImage = images[selectedImage];

  if (images.length === 0 || !currentImage) {
    return (
      <div
        className="flex aspect-square items-center justify-center rounded-xl bg-muted px-5 text-center text-sm text-muted-foreground"
        role="img"
        aria-label={en.productDetail.noImages}
      >
        {en.productDetail.noImages}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted/40">
        <Image
          src={currentImage.url}
          alt={productName}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-contain p-4 sm:p-8"
        />
      </div>
      {images.length > 1 ? (
        <div
          role="group"
          className="flex gap-3 overflow-x-auto pb-1"
          aria-label={productName}
        >
          {images.map((image, index) => (
            <button
              key={`${image.url}-${image.position}`}
              type="button"
              className={`relative min-h-16 min-w-16 overflow-hidden rounded-md border bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selectedImage === index ? "border-primary ring-1 ring-primary" : "border-border"
              }`}
              aria-label={`${productName} ${index + 1}`}
              aria-pressed={selectedImage === index}
              onClick={() => setSelectedImage(index)}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="64px"
                className="object-contain p-1"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
