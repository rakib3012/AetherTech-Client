import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createIncompleteOrderCapturer,
  QUIET_DEBOUNCE_MS,
} from "@/lib/hooks/useIncompleteOrderCapture";
import type { IncompleteOrderCartItem } from "@/lib/types/incompleteOrderTypes";

const SAMPLE_CART: IncompleteOrderCartItem[] = [
  {
    variant_id: 10,
    product_id: 5,
    product_name: "Anker PowerCore 20000",
    sku: "ANK-PC-20K",
    quantity: 1,
    unit_price: "3490.00",
  },
];

describe("createIncompleteOrderCapturer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T10:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("sends 0 requests for partial phones or invalid Bangladesh prefixes even after 10s", () => {
    const send = vi.fn();
    const capturer = createIncompleteOrderCapturer({
      sessionId: "session-test-1",
      throttleSeconds: 10,
      send,
    });

    capturer.update({ phone: "0171234", name: "Rakib", cart: SAMPLE_CART });
    vi.advanceTimersByTime(10_000);
    expect(send).not.toHaveBeenCalled();

    capturer.update({ phone: "01212345678", name: "Rakib", cart: SAMPLE_CART });
    vi.advanceTimersByTime(10_000);
    expect(send).not.toHaveBeenCalled();

    capturer.dispose();
  });

  it("does not send per keystroke and sends exactly 1 request after 1500ms of quiet", () => {
    const send = vi.fn();
    const capturer = createIncompleteOrderCapturer({
      sessionId: "session-test-2",
      throttleSeconds: 10,
      send,
    });

    const fullPhone = "01712345678";
    for (let i = 1; i <= fullPhone.length; i += 1) {
      capturer.update({
        phone: fullPhone.slice(0, i),
        name: "Rakib Hasan",
        cart: SAMPLE_CART,
      });
      vi.advanceTimersByTime(100);
    }

    expect(send).not.toHaveBeenCalled();

    // 100ms already elapsed after the final keystroke; advance to 1400ms total quiet.
    vi.advanceTimersByTime(1300);
    expect(send).not.toHaveBeenCalled();

    // Reach 1500ms quiet -> exactly 1 request fires.
    vi.advanceTimersByTime(100);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({
      session_id: "session-test-2",
      phone: "01712345678",
      name: "Rakib Hasan",
      district: null,
      thana: null,
      address: null,
      cart: SAMPLE_CART,
      website: "",
    });

    capturer.dispose();
  });

  it("skips duplicate payloads and throttles subsequent updates to once per throttle window", () => {
    const send = vi.fn();
    const capturer = createIncompleteOrderCapturer({
      sessionId: "session-test-3",
      throttleSeconds: 10,
      send,
    });

    capturer.update({
      phone: "01812345678",
      name: "Nadia",
      district: "Dhaka",
      thana: "Dhanmondi",
      address: "Road 10",
      cart: SAMPLE_CART,
    });
    vi.advanceTimersByTime(QUIET_DEBOUNCE_MS);
    expect(send).toHaveBeenCalledTimes(1);

    // Identical data produces 0 duplicate requests.
    capturer.update({
      phone: "01812345678",
      name: "  Nadia  ",
      district: "Dhaka",
      thana: "Dhanmondi",
      address: "Road 10",
      cart: [...SAMPLE_CART],
    });
    vi.advanceTimersByTime(15_000);
    expect(send).toHaveBeenCalledTimes(1);

    // Change address & cart inside a fresh 10s throttle window after a second send.
    capturer.update({
      phone: "01812345678",
      name: "Nadia",
      district: "Dhaka",
      thana: "Dhanmondi",
      address: "Road 10, House 4",
      cart: SAMPLE_CART,
    });
    vi.advanceTimersByTime(QUIET_DEBOUNCE_MS);
    expect(send).toHaveBeenCalledTimes(2);

    // Immediate next change within 10s window must wait for the 10s throttle.
    vi.advanceTimersByTime(2_000);
    capturer.update({
      phone: "01812345678",
      name: "Nadia Akter",
      district: "Dhaka",
      thana: "Dhanmondi",
      address: "Road 10, House 4",
      cart: [
        ...SAMPLE_CART,
        {
          variant_id: 11,
          product_id: 6,
          product_name: "USB-C Cable",
          sku: "USBC-1M",
          quantity: 2,
          unit_price: "350.00",
        },
      ],
    });

    // After 1.5s quiet (3.5s since last send), still inside 10s throttle -> not sent yet.
    vi.advanceTimersByTime(QUIET_DEBOUNCE_MS);
    expect(send).toHaveBeenCalledTimes(2);

    // 6.4s later (9.9s since last send) -> still not sent.
    vi.advanceTimersByTime(6_400);
    expect(send).toHaveBeenCalledTimes(2);

    // At 10s since last send -> trailing update fires once.
    vi.advanceTimersByTime(100);
    expect(send).toHaveBeenCalledTimes(3);
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({
        name: "Nadia Akter",
        cart: expect.arrayContaining([
          expect.objectContaining({ product_name: "USB-C Cable", quantity: 2 }),
        ]),
      }),
    );

    capturer.dispose();
  });

  it("sends 0 requests when honeypot is non-empty or capture is disabled", () => {
    const send = vi.fn();
    const capturer = createIncompleteOrderCapturer({
      sessionId: "session-test-4",
      throttleSeconds: 10,
      send,
    });

    capturer.update({
      phone: "01912345678",
      name: "Bot",
      cart: SAMPLE_CART,
      website: "https://spam.example",
    });
    vi.advanceTimersByTime(15_000);
    expect(send).not.toHaveBeenCalled();

    capturer.update({
      phone: "01912345678",
      name: "Real User",
      cart: SAMPLE_CART,
      website: "",
      disabled: true,
    });
    vi.advanceTimersByTime(15_000);
    expect(send).not.toHaveBeenCalled();

    capturer.dispose();
  });
});
