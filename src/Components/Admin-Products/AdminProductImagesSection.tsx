"use client";

import Image from "next/image";
import { UploadCloud } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { ApiError } from "@/lib/api/client";
import { resolveMediaUrl } from "@/lib/api/media";
import {
  useDeleteProductImage,
  useReorderProductImages,
  useUploadProductImage,
} from "@/lib/hooks/api/adminProducts";
import type { AdminProduct } from "@/lib/types/adminProductTypes";

const ACCEPTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

type PendingImage = {
  id: string;
  file: File;
  previewUrl: string;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdminProductImagesSection({
  product,
  canManage,
}: {
  product: AdminProduct;
  canManage: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingRef = useRef<PendingImage[]>([]);
  const nextIdRef = useRef(0);

  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const uploadImage = useUploadProductImage();
  const reorderImages = useReorderProductImages();
  const deleteImage = useDeleteProductImage();

  const isUploading = uploadProgress !== null;

  useEffect(() => {
    pendingRef.current = pendingImages;
  }, [pendingImages]);

  useEffect(() => {
    return () => {
      for (const item of pendingRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const sortedImages = [...(product.images ?? [])].sort(
    (a, b) => a.position - b.position,
  );

  const stageFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const staged: PendingImage[] = [];
    const rejected: string[] = [];

    for (const file of incoming) {
      if (file.type && !ACCEPTED_MIME_TYPES.has(file.type)) {
        rejected.push(`${file.name} (unsupported format)`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        rejected.push(`${file.name} (exceeds 5MB)`);
        continue;
      }
      nextIdRef.current += 1;
      staged.push({
        id: `pending-${nextIdRef.current}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (rejected.length > 0) {
      toast.error(`Skipped: ${rejected.join(", ")}`);
    }

    if (staged.length > 0) {
      setPendingImages((prev) => [...prev, ...staged]);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      stageFiles(event.target.files);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!canManage || isUploading) return;
    if (event.dataTransfer.files) {
      stageFiles(event.dataTransfer.files);
    }
  };

  const handleRemovePending = (id: string) => {
    setPendingImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleClearPending = () => {
    for (const item of pendingImages) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setPendingImages([]);
  };

  const handleSavePending = async () => {
    if (!canManage || pendingImages.length === 0 || isUploading) return;

    const queue = [...pendingImages];
    let uploadedCount = 0;

    try {
      for (let i = 0; i < queue.length; i += 1) {
        const item = queue[i];
        setUploadProgress({ current: i + 1, total: queue.length });
        await uploadImage.mutateAsync({
          productId: product.id,
          file: item.file,
        });
        uploadedCount += 1;
        URL.revokeObjectURL(item.previewUrl);
        setPendingImages((prev) => prev.filter((p) => p.id !== item.id));
      }

      toast.success(
        uploadedCount === 1
          ? "1 image uploaded."
          : `${uploadedCount} images uploaded.`,
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to upload image.",
      );
    } finally {
      setUploadProgress(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sortedImages.length) return;

    const reordered = [...sortedImages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    try {
      await reorderImages.mutateAsync({
        productId: product.id,
        imageIds: reordered.map((img) => img.id),
      });
      toast.success("Image order updated.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to reorder images.",
      );
    }
  };

  const handleDelete = async (imageId: number) => {
    try {
      await deleteImage.mutateAsync({ productId: product.id, imageId });
      setConfirmDeleteId(null);
      toast.success("Image deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to delete image.",
      );
    }
  };

  return (
    <Card id="section-images" className="scroll-mt-20">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base">
            Product images ({sortedImages.length})
          </CardTitle>
          <CardDescription>
            Images are automatically cropped to 1:1 WebP. The first image is the
            primary thumbnail.
          </CardDescription>
        </div>
        {canManage ? (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              aria-label="Choose product images"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              Choose images
            </Button>
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-6">
        {canManage ? (
          <div
            role="button"
            tabIndex={isUploading ? -1 : 0}
            aria-label="Drag and drop product images or click to browse"
            onClick={() => {
              if (!isUploading) fileInputRef.current?.click();
            }}
            onKeyDown={(event) => {
              if (
                !isUploading &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              if (!isUploading) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/20 hover:border-primary/50 hover:bg-muted/40"
            } ${isUploading ? "pointer-events-none opacity-60" : ""}`}
          >
            <UploadCloud
              className="size-6 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="text-sm font-medium">
              Drag &amp; drop images here or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              JPG, PNG, WebP up to 5MB
            </p>
          </div>
        ) : null}

        {pendingImages.length > 0 ? (
          <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">
                  Pending upload ({pendingImages.length})
                </h3>
                {uploadProgress ? (
                  <span className="text-xs text-muted-foreground">
                    Uploading {uploadProgress.current} of {uploadProgress.total}
                    ...
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={isUploading}
                  onClick={handleSavePending}
                >
                  {uploadProgress
                    ? `Uploading ${uploadProgress.current} of ${uploadProgress.total}...`
                    : `Save images (${pendingImages.length})`}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isUploading}
                  onClick={handleClearPending}
                >
                  Clear
                </Button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {pendingImages.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-md bg-muted">
                    <Image
                      src={item.previewUrl}
                      alt={item.file.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <p
                      className="truncate font-medium"
                      title={item.file.name}
                    >
                      {item.file.name}
                    </p>
                    <p className="text-muted-foreground">
                      {formatFileSize(item.file.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isUploading}
                    onClick={() => handleRemovePending(item.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {sortedImages.length === 0 ? (
          <div className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No images uploaded yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {sortedImages.map((image, index) => {
              const resolvedUrl = resolveMediaUrl(image.url);
              return (
                <div
                  key={image.id}
                  className="flex flex-col gap-2 rounded-lg border border-border p-3"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-md bg-muted">
                    {resolvedUrl ? (
                      <Image
                        src={resolvedUrl}
                        alt={`${product.name} image ${index + 1}`}
                        fill
                        unoptimized={resolvedUrl.startsWith("/media/")}
                        className="object-cover"
                      />
                    ) : null}
                    {index === 0 ? (
                      <Badge className="absolute left-2 top-2 text-xs">
                        Primary
                      </Badge>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Position {index + 1}</span>
                    <span>ID #{image.id}</span>
                  </div>
                  {canManage ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={index === 0 || reorderImages.isPending}
                        onClick={() => handleMove(index, -1)}
                      >
                        Up
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={
                          index === sortedImages.length - 1 ||
                          reorderImages.isPending
                        }
                        onClick={() => handleMove(index, 1)}
                      >
                        Down
                      </Button>
                      {confirmDeleteId === image.id ? (
                        <>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={deleteImage.isPending}
                            onClick={() => handleDelete(image.id)}
                          >
                            Confirm
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(image.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
