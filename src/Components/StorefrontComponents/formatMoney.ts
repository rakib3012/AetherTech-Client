export function formatMoney(amount: string): string {
  const [wholePart, fraction] = amount.split(".");
  const groupedWhole = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `৳${groupedWhole}${fraction ? `.${fraction}` : ""}`;
}
