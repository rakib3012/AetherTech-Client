import { getApiOrigin } from "@/lib/api/env";

const DEFAULT_BACKUP_FILENAME = "aethertech-backup.sql.gz";

function parseContentDispositionFilename(header: string | null): string {
  if (!header) {
    return DEFAULT_BACKUP_FILENAME;
  }

  const utf8Match = /filename\*=UTF-8''([^;\n]+)/i.exec(header);
  if (utf8Match?.[1]) {
    try {
      const decoded = decodeURIComponent(utf8Match[1].trim());
      if (decoded) {
        return decoded;
      }
    } catch {
      // Fall through to standard filename parsing.
    }
  }

  const quotedMatch = /filename="([^"]+)"/i.exec(header);
  if (quotedMatch?.[1]?.trim()) {
    return quotedMatch[1].trim();
  }

  const plainMatch = /filename=([^;\n]+)/i.exec(header);
  if (plainMatch?.[1]?.trim()) {
    return plainMatch[1].trim().replace(/^["']|["']$/g, "");
  }

  return DEFAULT_BACKUP_FILENAME;
}

async function extractErrorDetail(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      const payload = (await response.json()) as Record<string, unknown>;
      if (typeof payload.detail === "string" && payload.detail.trim()) {
        return payload.detail.trim();
      }
      if (Array.isArray(payload.detail) && payload.detail.length > 0) {
        const first = payload.detail[0] as Record<string, unknown> | null;
        if (first && typeof first.msg === "string" && first.msg.trim()) {
          return first.msg.trim();
        }
      }
    } catch {
      // Fall back to generic message.
    }
  }
  return "Could not download database backup. Please try again.";
}

export async function downloadAdminBackup(key?: string): Promise<string> {
  const url = new URL(`${getApiOrigin()}/api/v1/admin/backups/download`);
  if (key && key.trim()) {
    url.searchParams.set("key", key.trim());
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: "GET",
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Could not reach the server. Check your connection and try again.",
    );
  }

  if (!response.ok) {
    const detail = await extractErrorDetail(response);
    throw new Error(detail);
  }

  const filename = parseContentDispositionFilename(
    response.headers.get("content-disposition"),
  );
  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);

  try {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.URL.revokeObjectURL(objectUrl);
  }

  return filename;
}
