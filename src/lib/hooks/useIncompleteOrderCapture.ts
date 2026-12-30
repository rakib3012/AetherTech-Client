"use client";

import { useEffect, useRef } from "react";

import { captureIncompleteOrder } from "@/lib/hooks/api/incompleteOrders/captureIncompleteOrder";
import type {
  IncompleteOrderCaptureRequest,
  IncompleteOrderCartItem,
} from "@/lib/types/incompleteOrderTypes";

export const CHECKOUT_SESSION_STORAGE_KEY = "aethertech_checkout_session_id";
export const QUIET_DEBOUNCE_MS = 1500;
export const DEFAULT_THROTTLE_SECONDS = 10;

const COMPLETE_BD_PHONE_RE = /^01[3-9]\d{8}$/;

export interface IncompleteOrderCaptureInput {
  phone: string;
  name?: string | null;
  district?: string | null;
  thana?: string | null;
  address?: string | null;
  cart: IncompleteOrderCartItem[];
  website?: string;
  disabled?: boolean;
}

export interface UseIncompleteOrderCaptureOptions
  extends IncompleteOrderCaptureInput {
  throttleSeconds?: number;
}

export interface IncompleteOrderCapturerOptions {
  sessionId: string;
  throttleSeconds?: number;
  send: (payload: IncompleteOrderCaptureRequest) => Promise<boolean> | void;
  now?: () => number;
}

export interface IncompleteOrderCapturer {
  update: (input: IncompleteOrderCaptureInput) => void;
  setThrottleSeconds: (seconds: number) => void;
  cancel: () => void;
  dispose: () => void;
}

export function isCompleteBdPhone(raw: string): boolean {
  return COMPLETE_BD_PHONE_RE.test(raw.trim());
}

function normalizeOptionalText(value?: string | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeCart(
  cart: IncompleteOrderCartItem[],
): IncompleteOrderCartItem[] {
  return cart.map((item) => ({
    variant_id: item.variant_id ?? null,
    product_id: item.product_id ?? null,
    product_name: item.product_name.trim(),
    sku: item.sku ?? null,
    quantity: item.quantity,
    unit_price: item.unit_price ?? null,
  }));
}

function buildPayload(
  sessionId: string,
  input: IncompleteOrderCaptureInput,
): IncompleteOrderCaptureRequest {
  return {
    session_id: sessionId,
    phone: input.phone.trim(),
    name: normalizeOptionalText(input.name),
    district: normalizeOptionalText(input.district),
    thana: normalizeOptionalText(input.thana),
    address: normalizeOptionalText(input.address),
    cart: normalizeCart(input.cart),
    website: "",
  };
}

function buildFingerprint(payload: IncompleteOrderCaptureRequest): string {
  return JSON.stringify({
    phone: payload.phone,
    name: payload.name ?? null,
    district: payload.district ?? null,
    thana: payload.thana ?? null,
    address: payload.address ?? null,
    cart: payload.cart ?? [],
  });
}

function sanitizeThrottleSeconds(seconds?: number): number {
  if (
    typeof seconds === "number" &&
    Number.isFinite(seconds) &&
    seconds >= 1
  ) {
    return seconds;
  }
  return DEFAULT_THROTTLE_SECONDS;
}

export function createIncompleteOrderCapturer(
  options: IncompleteOrderCapturerOptions,
): IncompleteOrderCapturer {
  const { sessionId, send, now = () => Date.now() } = options;
  let throttleMs = sanitizeThrottleSeconds(options.throttleSeconds) * 1000;

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let throttleTimer: ReturnType<typeof setTimeout> | null = null;
  let lastSentKey: string | null = null;
  let lastSentFingerprint: string | null = null;
  let lastSentAt: number | null = null;

  let pendingPayload: IncompleteOrderCaptureRequest | null = null;
  let pendingFingerprint: string | null = null;
  let pendingKey: string | null = null;
  let disposed = false;

  const clearTimers = () => {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (throttleTimer !== null) {
      clearTimeout(throttleTimer);
      throttleTimer = null;
    }
  };

  const clearPending = () => {
    pendingPayload = null;
    pendingFingerprint = null;
    pendingKey = null;
  };

  const flushPending = () => {
    if (
      disposed ||
      !pendingPayload ||
      !pendingFingerprint ||
      !pendingKey
    ) {
      return;
    }
    if (
      pendingKey === lastSentKey &&
      pendingFingerprint === lastSentFingerprint
    ) {
      clearPending();
      return;
    }

    if (lastSentAt !== null && pendingKey === lastSentKey) {
      const elapsed = now() - lastSentAt;
      if (elapsed < throttleMs) {
        throttleTimer = setTimeout(() => {
          throttleTimer = null;
          flushPending();
        }, throttleMs - elapsed);
        return;
      }
    }

    const payloadToSend = pendingPayload;
    lastSentKey = pendingKey;
    lastSentFingerprint = pendingFingerprint;
    lastSentAt = now();
    clearPending();
    void send(payloadToSend);
  };

  return {
    setThrottleSeconds(seconds: number) {
      throttleMs = sanitizeThrottleSeconds(seconds) * 1000;
    },

    update(input: IncompleteOrderCaptureInput) {
      if (disposed) return;

      clearTimers();

      if (input.disabled) {
        clearPending();
        return;
      }

      if (typeof input.website === "string" && input.website.trim().length > 0) {
        clearPending();
        return;
      }

      if (!isCompleteBdPhone(input.phone)) {
        clearPending();
        return;
      }

      const payload = buildPayload(sessionId, input);
      const key = `${sessionId}|${payload.phone}`;
      const fingerprint = buildFingerprint(payload);

      if (key === lastSentKey && fingerprint === lastSentFingerprint) {
        clearPending();
        return;
      }

      pendingPayload = payload;
      pendingKey = key;
      pendingFingerprint = fingerprint;

      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        flushPending();
      }, QUIET_DEBOUNCE_MS);
    },

    cancel() {
      clearTimers();
      clearPending();
    },

    dispose() {
      disposed = true;
      clearTimers();
      clearPending();
    },
  };
}

function getOrCreateCheckoutSessionId(): string {
  const generate = () => {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }
    return `chk-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  };

  if (typeof window === "undefined") {
    return generate();
  }

  try {
    const existing = window.sessionStorage.getItem(
      CHECKOUT_SESSION_STORAGE_KEY,
    );
    if (existing && existing.trim().length >= 8) {
      return existing;
    }
    const created = generate();
    window.sessionStorage.setItem(CHECKOUT_SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return generate();
  }
}

export function useIncompleteOrderCapture({
  phone,
  name,
  district,
  thana,
  address,
  cart,
  website = "",
  disabled = false,
  throttleSeconds = DEFAULT_THROTTLE_SECONDS,
}: UseIncompleteOrderCaptureOptions): void {
  const capturerRef = useRef<IncompleteOrderCapturer | null>(null);
  const cartSignature = JSON.stringify(cart);

  useEffect(() => {
    const capturer = createIncompleteOrderCapturer({
      sessionId: getOrCreateCheckoutSessionId(),
      throttleSeconds,
      send: captureIncompleteOrder,
    });
    capturerRef.current = capturer;

    return () => {
      capturer.dispose();
      capturerRef.current = null;
    };
    // Session capturer lives for the mount lifetime; throttle updates are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    capturerRef.current?.setThrottleSeconds(throttleSeconds);
  }, [throttleSeconds]);

  useEffect(() => {
    capturerRef.current?.update({
      phone,
      name,
      district,
      thana,
      address,
      cart,
      website,
      disabled,
    });
    // cartSignature tracks deep changes in cart items cleanly without unstable array references.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, name, district, thana, address, cartSignature, website, disabled]);
}
