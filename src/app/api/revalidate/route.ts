import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

import { STOREFRONT_TAGS } from "@/lib/api/server/storefront";

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ revalidated: false }, { status: 503 });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const expectedBytes = Buffer.from(secret);
  const suppliedBytes = Buffer.from(supplied);
  if (
    suppliedBytes.length !== expectedBytes.length ||
    !timingSafeEqual(suppliedBytes, expectedBytes)
  ) {
    return Response.json({ revalidated: false }, { status: 401 });
  }

  for (const tag of Object.values(STOREFRONT_TAGS)) {
    revalidateTag(tag, "max");
  }
  return Response.json({ revalidated: true });
}
