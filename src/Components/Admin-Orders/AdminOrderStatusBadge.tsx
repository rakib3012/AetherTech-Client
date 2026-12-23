import { Badge } from "@/Components/ui/badge";
import type { AdminOrderStatus } from "@/lib/types/adminOrderTypes";

const STATUS_VARIANTS: Record<
  AdminOrderStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  Pending: "secondary",
  Confirmed: "default",
  Hold: "outline",
  "Sent to courier": "outline",
  Shipped: "default",
  Delivered: "default",
  Returned: "destructive",
  Cancelled: "destructive",
  Fake: "destructive",
};

export function AdminOrderStatusBadge({ status }: { status: AdminOrderStatus }) {
  return <Badge variant={STATUS_VARIANTS[status]}>{status}</Badge>;
}
