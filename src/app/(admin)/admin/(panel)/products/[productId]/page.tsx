import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AdminProductEditorComponent } from "@/Components/Admin-Products/AdminProductEditorComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Edit Product",
  description: "Edit product details, category specs, variants, and images.",
  robots: {
    index: false,
    follow: false,
  },
};

type AdminProductDetailPageProps = {
  params: Promise<{ productId: string }>;
};

export default async function AdminProductDetailPage({
  params,
}: AdminProductDetailPageProps) {
  const { productId } = await params;
  const parsedProductId = Number(productId);
  if (!Number.isInteger(parsedProductId) || parsedProductId < 1) {
    notFound();
  }

  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Could not reach the server. Check your connection and try again.
        </p>
      </section>
    );
  }

  return (
    <AdminProductEditorComponent
      productId={parsedProductId}
      permissions={session.admin.permissions}
    />
  );
}
