export interface MoneyFormatOptions {
  /** ISO 4217 code used when a price carries no currency of its own. */
  currency?: string
  /** BCP 47 locale for number formatting, e.g. "en-HK". */
  locale?: string
}

export function formatCurrency(
  amount: number | null | undefined,
  currency = "USD",
  locale = "en-US"
): string {
  if (amount == null) return "—"
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatPriceLabel(
  nature: "SECOND_HAND_DEALER" | "LUXURY_CAR_RENTAL",
  price: number | { amount: number; currency?: string } | null | undefined,
  options: MoneyFormatOptions = {}
): string {
  if (price == null) return "—"
  const fallback = options.currency ?? "USD"
  const amount = typeof price === "number" ? price : price.amount
  const currency = typeof price === "number" ? fallback : price.currency ?? fallback
  const formatted = formatCurrency(amount, currency, options.locale)
  return nature === "LUXURY_CAR_RENTAL" ? `${formatted}/day` : formatted
}
