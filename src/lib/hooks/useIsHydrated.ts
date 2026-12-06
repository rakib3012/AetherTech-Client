"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** Return true once React has hydrated on the client without triggering effect state updates. */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
