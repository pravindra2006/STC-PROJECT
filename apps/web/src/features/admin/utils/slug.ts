import { formatInr as sharedFormatInr } from "@repo/shared";

export function toSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatInr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return sharedFormatInr(amount, { maxFractionDigits: 0 });
}
