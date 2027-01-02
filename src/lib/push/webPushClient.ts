import type { PushSubscribeRequest } from "@/lib/types/pushTypes";

const ADMIN_PUSH_SW_PATH = "/sw.js";

export function isWebPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function urlBase64ToUint8Array(
  base64String: string,
): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

export function extractPushSubscriptionPayload(
  subscription: Pick<PushSubscription, "toJSON">,
): PushSubscribeRequest | null {
  const json = subscription.toJSON();
  const endpoint = typeof json.endpoint === "string" ? json.endpoint.trim() : "";
  const p256dh =
    typeof json.keys?.p256dh === "string" ? json.keys.p256dh.trim() : "";
  const auth = typeof json.keys?.auth === "string" ? json.keys.auth.trim() : "";

  if (!endpoint || !p256dh || !auth) {
    return null;
  }

  return {
    endpoint,
    keys: {
      p256dh,
      auth,
    },
  };
}

export async function registerAdminPushServiceWorker(): Promise<ServiceWorkerRegistration> {
  if (!isWebPushSupported()) {
    throw new Error("Browser notifications are not supported in this browser.");
  }

  await navigator.serviceWorker.register(ADMIN_PUSH_SW_PATH, { scope: "/" });
  return navigator.serviceWorker.ready;
}

export async function getCurrentBrowserSubscription(): Promise<PushSubscription | null> {
  if (!isWebPushSupported()) {
    return null;
  }

  const registration = await navigator.serviceWorker.getRegistration("/");
  if (!registration) {
    return null;
  }

  return registration.pushManager.getSubscription();
}

export async function subscribeBrowserPush(
  vapidPublicKey: string,
): Promise<PushSubscribeRequest> {
  if (!isWebPushSupported()) {
    throw new Error("Browser notifications are not supported in this browser.");
  }

  let permission = Notification.permission;
  if (permission === "default") {
    permission = await Notification.requestPermission();
  }

  if (permission !== "granted") {
    throw new Error(
      "Notifications are blocked in your browser settings. Allow notifications for this site to enable alerts.",
    );
  }

  const registration = await registerAdminPushServiceWorker();
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
  }

  const payload = extractPushSubscriptionPayload(subscription);
  if (!payload) {
    throw new Error(
      "Browser returned an incomplete push subscription. Please try again.",
    );
  }

  return payload;
}

export async function unsubscribeBrowserPush(): Promise<string | null> {
  const subscription = await getCurrentBrowserSubscription();
  if (!subscription) {
    return null;
  }

  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  return endpoint;
}
