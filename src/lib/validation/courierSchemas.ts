import { z } from "zod";

const NON_NEGATIVE_DECIMAL_RE = /^\d{1,10}(\.\d{1,2})?$/;

export const reconcileConsignmentSchema = z.object({
  collected_amount: z
    .string()
    .trim()
    .min(1, "Collected amount is required.")
    .refine((value) => NON_NEGATIVE_DECIMAL_RE.test(value), {
      message:
        "Enter a non-negative amount with up to 2 decimal places (e.g. 1250 or 1250.50).",
    }),
  note: z
    .string()
    .trim()
    .max(1000, "Note must be 1000 characters or fewer.")
    .optional(),
});

export type ReconcileConsignmentFormValues = z.infer<
  typeof reconcileConsignmentSchema
>;

function parseNonNegativeToPaisa(raw: string): number | null {
  const trimmed = raw.trim();
  if (!NON_NEGATIVE_DECIMAL_RE.test(trimmed)) return null;
  const [wholePart = "0", fractionPart = ""] = trimmed.split(".");
  const paddedFraction = `${fractionPart}00`.slice(0, 2);
  return Number.parseInt(wholePart, 10) * 100 + Number.parseInt(paddedFraction, 10);
}

/**
 * Computes collected - cod_amount in integer paisa for a live UI preview.
 * The backend remains authoritative for persisted discrepancy calculation.
 */
export function computeDiscrepancyPreview(
  codAmount: string,
  collectedAmount: string,
): { paisa: number; decimal: string } | null {
  const codPaisa = parseNonNegativeToPaisa(codAmount);
  const collectedPaisa = parseNonNegativeToPaisa(collectedAmount);
  if (codPaisa === null || collectedPaisa === null) return null;

  const diff = collectedPaisa - codPaisa;
  const sign = diff < 0 ? "-" : "";
  const abs = Math.abs(diff);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return {
    paisa: diff,
    decimal: `${sign}${whole}.${frac}`,
  };
}
