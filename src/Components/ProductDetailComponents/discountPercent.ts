function toMinorUnits(amount: string): bigint {
  const [whole, fraction = ""] = amount.split(".");
  return (
    BigInt(whole) * BigInt(100) +
    BigInt(fraction.padEnd(2, "0").slice(0, 2))
  );
}

export function getDiscountPercent(
  regularPrice: string,
  offerPrice: string | null,
): string | null {
  if (!offerPrice) return null;
  const regular = toMinorUnits(regularPrice);
  const offer = toMinorUnits(offerPrice);
  if (regular <= BigInt(0) || offer >= regular) return null;
  const hundredthsPercent = ((regular - offer) * BigInt(10_000)) / regular;
  if (hundredthsPercent === BigInt(0)) return "less than 0.01";

  const whole = hundredthsPercent / BigInt(100);
  const fraction = (hundredthsPercent % BigInt(100))
    .toString()
    .padStart(2, "0")
    .replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}
