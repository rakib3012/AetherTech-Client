"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { toast, Toaster } from "sonner";

import { ApiError } from "@/lib/api/client";
import { adminAuthKeys } from "@/lib/hooks/api/adminAuth/keys";
import { authKeys } from "@/lib/hooks/api/auth/keys";

function subscribeToDocumentTheme(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getDocumentThemeSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" {
  return "light";
}

function isPassiveAuthProbe(queryKey: readonly unknown[]): boolean {
  return (
    (queryKey[0] === authKeys.all[0] && queryKey[1] === "me") ||
    (queryKey[0] === adminAuthKeys.all[0] && queryKey[1] === "me")
  );
}

function shouldRetryRequest(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < 1;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const resolvedTheme = useSyncExternalStore(
    subscribeToDocumentTheme,
    getDocumentThemeSnapshot,
    getServerThemeSnapshot,
  );

  const [queryClient] = useState(() => {
    const handleGlobalAuthError = (error: Error, isPassiveProbe = false) => {
      if (!(error instanceof ApiError)) {
        return;
      }
      if (isPassiveProbe && error.status === 401) {
        return;
      }

      const isAdminPath =
        typeof window !== "undefined" && window.location.pathname.startsWith("/admin");

      if (error.status === 401) {
        toast.error(error.detail || "Session expired. Please sign in again.");
        if (isAdminPath && window.location.pathname !== "/admin/login") {
          router.replace("/admin/login?reason=expired");
        }
        return;
      }

      if (error.status === 403) {
        toast.error(error.detail || "You do not have permission for this action.");
        if (isAdminPath && window.location.pathname !== "/admin/forbidden") {
          router.replace("/admin/forbidden");
        }
      }
    };

    return new QueryClient({
      queryCache: new QueryCache({
        onError: (error, query) => {
          handleGlobalAuthError(error, isPassiveAuthProbe(query.queryKey));
        },
      }),
      mutationCache: new MutationCache({
        onError: (error) => {
          handleGlobalAuthError(error, false);
        },
      }),
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          retry: shouldRetryRequest,
        },
        mutations: {
          retry: false,
        },
      },
    });
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors position="bottom-right" theme={resolvedTheme} closeButton />
    </QueryClientProvider>
  );
}
