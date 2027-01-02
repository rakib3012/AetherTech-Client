"use client";

import { Popover } from "@base-ui/react/popover";
import { Bell, BellOff } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/Components/ui/button";
import { ApiError } from "@/lib/api/client";
import { useAdminOrders } from "@/lib/hooks/api/adminOrders";
import {
  useAdminPushConfig,
  useSubscribeAdminPush,
  useUnsubscribeAdminPush,
} from "@/lib/hooks/api/push";
import {
  formatBdt,
  formatDhakaDateTime,
} from "@/lib/orders/adminOrderState";
import {
  getCurrentBrowserSubscription,
  isWebPushSupported,
  subscribeBrowserPush,
  unsubscribeBrowserPush,
} from "@/lib/push/webPushClient";

const SEEN_ORDER_IDS_STORAGE_KEY = "aethertech_admin_seen_order_ids";
const MAX_SEEN_ORDER_IDS = 200;
const ORDER_DETAIL_PATH_REGEX = /^\/admin\/orders\/(\d+)(?:\/|$)/;

function readSeenOrderIds(): number[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SEEN_ORDER_IDS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const validIds = parsed.filter(
      (item): item is number =>
        typeof item === "number" && Number.isInteger(item) && item > 0,
    );
    return validIds.slice(-MAX_SEEN_ORDER_IDS);
  } catch {
    return [];
  }
}

function writeSeenOrderIds(ids: number[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      SEEN_ORDER_IDS_STORAGE_KEY,
      JSON.stringify(ids.slice(-MAX_SEEN_ORDER_IDS)),
    );
  } catch {
    // localStorage can be unavailable in private browsing modes.
  }
}

function mergeSeenOrderIds(current: number[], incoming: number[]): number[] {
  if (incoming.length === 0) {
    return current;
  }

  const incomingSet = new Set(incoming);
  const retained = current.filter((id) => !incomingSet.has(id));
  const uniqueIncoming = Array.from(incomingSet);
  return [...retained, ...uniqueIncoming].slice(-MAX_SEEN_ORDER_IDS);
}

function extractOrderIdFromPathname(pathname: string | null): number | null {
  if (!pathname) {
    return null;
  }
  const match = ORDER_DETAIL_PATH_REGEX.exec(pathname);
  if (!match) {
    return null;
  }
  const parsed = Number(match[1]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

interface AdminPushBellButtonProps {
  permissions: string[];
}

export function AdminPushBellButton({ permissions }: AdminPushBellButtonProps) {
  const canViewOrders = permissions.includes("order:view");
  const pathname = usePathname();

  const [open, setOpen] = useState<boolean>(false);
  const [seenOrderIds, setSeenOrderIds] = useState<number[]>([]);
  const [supported, setSupported] = useState<boolean>(true);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [browserSubscribed, setBrowserSubscribed] = useState<boolean>(false);
  const [checkingBrowser, setCheckingBrowser] = useState<boolean>(true);
  const [isUpdatingBrowser, setIsUpdatingBrowser] = useState<boolean>(false);

  const pendingOrdersQuery = useAdminOrders(
    { status: "Pending", page: 1, page_size: 20 },
    { enabled: canViewOrders, refetchInterval: 30_000 },
  );
  const pushConfigQuery = useAdminPushConfig({ enabled: canViewOrders });
  const subscribeMutation = useSubscribeAdminPush();
  const unsubscribeMutation = useUnsubscribeAdminPush();

  function markOrdersAsSeen(orderIds: number[]) {
    if (orderIds.length === 0) {
      return;
    }

    setSeenOrderIds((prev) => {
      const next = mergeSeenOrderIds(prev, orderIds);
      writeSeenOrderIds(next);
      return next;
    });
  }

  useEffect(() => {
    if (!canViewOrders) {
      return;
    }

    let cancelled = false;

    async function hydrateSeenAndPush() {
      const storedIds = readSeenOrderIds();
      const activeOrderId = extractOrderIdFromPathname(pathname);
      const nextSeenIds =
        activeOrderId != null
          ? mergeSeenOrderIds(storedIds, [activeOrderId])
          : storedIds;

      if (activeOrderId != null) {
        writeSeenOrderIds(nextSeenIds);
      }

      if (!cancelled) {
        setSeenOrderIds(nextSeenIds);
      }

      if (!isWebPushSupported()) {
        if (!cancelled) {
          setSupported(false);
          setBrowserSubscribed(false);
          setCheckingBrowser(false);
        }
        return;
      }

      if (!cancelled) {
        setSupported(true);
        setPermission(Notification.permission);
      }

      try {
        const existing = await getCurrentBrowserSubscription();
        if (!cancelled) {
          setBrowserSubscribed(Boolean(existing));
        }
      } catch {
        if (!cancelled) {
          setBrowserSubscribed(false);
        }
      } finally {
        if (!cancelled) {
          setCheckingBrowser(false);
        }
      }
    }

    void hydrateSeenAndPush();

    return () => {
      cancelled = true;
    };
  }, [canViewOrders, pathname]);

  if (!canViewOrders) {
    return null;
  }

  const config = pushConfigQuery.data;
  const pendingOrders = pendingOrdersQuery.data?.items ?? [];
  const pendingTotal = pendingOrdersQuery.data?.total ?? 0;
  const visiblePendingOrders = pendingOrders.slice(0, 10);

  const seenSet = new Set(seenOrderIds);
  const unreadInFetched = pendingOrders.filter(
    (order) => !seenSet.has(order.id),
  ).length;
  const unreadCount =
    unreadInFetched + Math.max(0, pendingTotal - pendingOrders.length);
  const unreadBadgeText = unreadCount > 99 ? "99+" : String(unreadCount);

  const isBusy =
    isUpdatingBrowser ||
    subscribeMutation.isPending ||
    unsubscribeMutation.isPending;

  const isSubscribedForAdmin =
    browserSubscribed && (config?.subscription_count ?? 0) > 0;
  const isActive =
    supported && Boolean(config?.enabled) && isSubscribedForAdmin;

  const triggerAriaLabel = [
    "Order alerts",
    unreadCount > 0
      ? `${unreadCount} unread pending ${unreadCount === 1 ? "order" : "orders"}`
      : null,
    isActive ? "browser alerts active" : null,
  ]
    .filter(Boolean)
    .join(", ");

  async function handleEnableAlerts() {
    if (!config?.enabled || !config.vapid_public_key) {
      toast.error(
        "Order alerts are not set up on the server yet (developer setup required).",
      );
      return;
    }

    setIsUpdatingBrowser(true);
    try {
      const payload = await subscribeBrowserPush(config.vapid_public_key);
      await subscribeMutation.mutateAsync(payload);
      setPermission("granted");
      setBrowserSubscribed(true);
      toast.success("Order alerts enabled on this browser.");
    } catch (error) {
      if (isWebPushSupported()) {
        setPermission(Notification.permission);
      }
      if (error instanceof ApiError) {
        toast.error(error.detail || "Could not enable order alerts.");
      } else if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Could not enable order alerts. Please try again.");
      }
    } finally {
      setIsUpdatingBrowser(false);
    }
  }

  async function handleDisableAlerts() {
    setIsUpdatingBrowser(true);
    try {
      const endpoint = await unsubscribeBrowserPush();
      if (endpoint) {
        await unsubscribeMutation.mutateAsync({ endpoint });
      }
      setBrowserSubscribed(false);
      toast.success("Order alerts turned off on this browser.");
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.detail || "Could not turn off order alerts.");
      } else if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Could not turn off order alerts. Please try again.");
      }
    } finally {
      setIsUpdatingBrowser(false);
    }
  }

  function renderPendingOrdersSection() {
    if (pendingOrdersQuery.isLoading) {
      return (
        <p className="py-3 text-xs text-muted-foreground">
          Loading pending orders...
        </p>
      );
    }

    if (pendingOrdersQuery.isError) {
      return (
        <div className="flex items-center justify-between gap-2 py-2">
          <p className="text-xs text-muted-foreground">
            Could not load pending orders.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void pendingOrdersQuery.refetch();
            }}
          >
            Retry
          </Button>
        </div>
      );
    }

    if (visiblePendingOrders.length === 0) {
      return (
        <p className="py-3 text-xs text-muted-foreground">
          No pending orders right now.
        </p>
      );
    }

    return (
      <div className="max-h-64 divide-y divide-border overflow-y-auto pr-0.5">
        {visiblePendingOrders.map((order) => {
          const isUnread = !seenSet.has(order.id);
          const showRiskBadge =
            order.risk_score != null && order.risk_score > 30;
          const isHighRisk =
            order.risk_score != null && order.risk_score >= 70;

          return (
            <Link
              key={order.id}
              href={`/admin/orders/${order.id}`}
              onClick={() => {
                markOrdersAsSeen([order.id]);
                setOpen(false);
              }}
              className={
                isUnread
                  ? "block rounded-md bg-primary/5 px-2 py-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  : "block rounded-md px-2 py-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  {isUnread ? (
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full bg-blue-500"
                    />
                  ) : null}
                  <span
                    className={
                      isUnread
                        ? "truncate text-xs font-semibold tabular-nums text-popover-foreground"
                        : "truncate text-xs font-medium tabular-nums text-muted-foreground"
                    }
                  >
                    {order.order_number}
                  </span>
                  {showRiskBadge ? (
                    <span
                      className={
                        isHighRisk
                          ? "shrink-0 rounded-full border border-destructive/30 bg-destructive/10 px-1.5 py-0.5 text-[10px] font-medium leading-none text-destructive"
                          : "shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium leading-none text-amber-700 dark:text-amber-400"
                      }
                    >
                      Risk {order.risk_score}%
                    </span>
                  ) : null}
                </div>
                <span
                  className={
                    isUnread
                      ? "shrink-0 text-xs font-semibold tabular-nums text-popover-foreground"
                      : "shrink-0 text-xs font-medium tabular-nums text-muted-foreground"
                  }
                >
                  {formatBdt(order.total)}
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span className="truncate">{order.name}</span>
                <span className="shrink-0 tabular-nums">
                  {formatDhakaDateTime(order.created_at)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    );
  }

  function renderPushControls() {
    if (checkingBrowser || pushConfigQuery.isLoading) {
      return (
        <p className="text-xs text-muted-foreground">
          Checking notification status...
        </p>
      );
    }

    if (pushConfigQuery.isError) {
      return (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Could not check order alert status right now.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              void pushConfigQuery.refetch();
            }}
          >
            Try again
          </Button>
        </div>
      );
    }

    if (!supported) {
      return (
        <p className="text-xs text-muted-foreground">
          Browser notifications are not supported in this browser.
        </p>
      );
    }

    if (!config?.enabled) {
      return (
        <p className="text-xs text-muted-foreground">
          Order alerts are not set up on the server yet (developer setup
          required).
        </p>
      );
    }

    if (permission === "denied") {
      return (
        <p className="text-xs text-muted-foreground">
          Notifications are blocked in your browser settings. Allow
          notifications for this site to enable alerts.
        </p>
      );
    }

    if (isSubscribedForAdmin) {
      return (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full justify-center gap-1.5 text-muted-foreground hover:text-destructive"
          disabled={isBusy}
          onClick={() => {
            void handleDisableAlerts();
          }}
        >
          <BellOff className="size-3.5" aria-hidden="true" />
          <span>
            {unsubscribeMutation.isPending || isUpdatingBrowser
              ? "Turning off..."
              : "Turn off alerts"}
          </span>
        </Button>
      );
    }

    return (
      <div className="space-y-2.5">
        <p className="text-xs text-muted-foreground">
          Get instant Chrome alerts when a new order arrives.
        </p>
        <Button
          type="button"
          size="sm"
          className="w-full"
          disabled={isBusy}
          onClick={() => {
            void handleEnableAlerts();
          }}
        >
          {subscribeMutation.isPending || isUpdatingBrowser
            ? "Enabling..."
            : "Enable order alerts"}
        </Button>
      </div>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen} modal={false}>
      <Popover.Trigger
        type="button"
        aria-label={triggerAriaLabel}
        title="Order Alerts"
        className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-secondary text-secondary-foreground transition-all hover:border-foreground/30 hover:ring-2 hover:ring-ring/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Bell className="size-4" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none tabular-nums text-destructive-foreground ring-2 ring-card"
          >
            {unreadBadgeText}
          </span>
        ) : null}
        {isActive ? (
          <span
            aria-hidden="true"
            className="absolute bottom-0.5 right-0.5 size-2 rounded-full bg-emerald-500 ring-2 ring-card"
          />
        ) : null}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8} className="z-50">
          <Popover.Popup className="z-50 w-80 rounded-lg border border-border bg-popover p-3.5 text-popover-foreground shadow-md outline-none sm:w-96">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Popover.Title className="text-sm font-semibold text-popover-foreground">
                    Pending Orders
                  </Popover.Title>
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">
                    {pendingTotal}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        markOrdersAsSeen(
                          pendingOrders.map((order) => order.id),
                        );
                      }}
                      className="cursor-pointer rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Mark all read
                    </button>
                  ) : null}
                  <Link
                    href="/admin/orders?status=Pending"
                    onClick={() => setOpen(false)}
                    className="rounded-sm text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    View all
                  </Link>
                </div>
              </div>
              {renderPendingOrdersSection()}
            </div>

            <div className="mt-3 border-t border-border pt-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-popover-foreground">
                  Browser Push Alerts
                </h3>
                {isActive ? (
                  <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    On
                  </span>
                ) : null}
              </div>
              {renderPushControls()}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
