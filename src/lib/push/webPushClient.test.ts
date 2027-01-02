import { describe, expect, it } from "vitest";

import {
  extractPushSubscriptionPayload,
  urlBase64ToUint8Array,
} from "@/lib/push/webPushClient";

describe("urlBase64ToUint8Array", () => {
  it("decodes standard unpadded base64url strings into exact bytes", () => {
    // "Hello" -> base64 "SGVsbG8=" -> base64url without padding "SGVsbG8"
    const bytes = urlBase64ToUint8Array("SGVsbG8");
    expect(Array.from(bytes)).toEqual([72, 101, 108, 108, 111]);
  });

  it("handles base64url '-' and '_' characters and padding length mod 4 === 2", () => {
    // Bytes [251, 255] -> base64 "+/8=" -> base64url "-_8"
    const bytes = urlBase64ToUint8Array("-_8");
    expect(Array.from(bytes)).toEqual([251, 255]);
  });

  it("handles already aligned length mod 4 === 0 strings", () => {
    // Bytes [0, 16, 131] -> base64 "ABCD"
    const bytes = urlBase64ToUint8Array("ABCD");
    expect(Array.from(bytes)).toEqual([0, 16, 131]);
  });
});

describe("extractPushSubscriptionPayload", () => {
  it("extracts endpoint and encryption keys from a valid PushSubscription", () => {
    const subscription = {
      toJSON: () => ({
        endpoint: "https://fcm.googleapis.com/fcm/send/example-token",
        keys: {
          p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls",
          auth: "tBHItJI5svbpez7KI4CCXg",
        },
      }),
    };

    expect(extractPushSubscriptionPayload(subscription)).toEqual({
      endpoint: "https://fcm.googleapis.com/fcm/send/example-token",
      keys: {
        p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls",
        auth: "tBHItJI5svbpez7KI4CCXg",
      },
    });
  });

  it("returns null when endpoint is missing or blank", () => {
    const missingEndpoint = {
      toJSON: () => ({
        endpoint: "   ",
        keys: {
          p256dh: "valid-p256dh",
          auth: "valid-auth",
        },
      }),
    };

    expect(extractPushSubscriptionPayload(missingEndpoint)).toBeNull();
  });

  it("returns null when keys object or either key is missing", () => {
    const noKeys = {
      toJSON: () => ({
        endpoint: "https://fcm.googleapis.com/fcm/send/example-token",
      }),
    };
    const missingAuth = {
      toJSON: () => ({
        endpoint: "https://fcm.googleapis.com/fcm/send/example-token",
        keys: {
          p256dh: "valid-p256dh",
        },
      }),
    };
    const missingP256dh = {
      toJSON: () => ({
        endpoint: "https://fcm.googleapis.com/fcm/send/example-token",
        keys: {
          auth: "valid-auth",
        },
      }),
    };

    expect(extractPushSubscriptionPayload(noKeys)).toBeNull();
    expect(extractPushSubscriptionPayload(missingAuth)).toBeNull();
    expect(extractPushSubscriptionPayload(missingP256dh)).toBeNull();
  });
});
