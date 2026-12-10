export function serializeSpecFilterValue(attributeKey: string, value: string): string {
  const cleanValue = value.trim();
  return cleanValue ? `${attributeKey}:${cleanValue}` : "";
}
