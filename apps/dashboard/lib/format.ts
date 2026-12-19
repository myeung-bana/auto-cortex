import {
  formatCurrency,
  formatDate as formatDateBase,
  formatDateTime as formatDateTimeBase,
  formatPriceLabel,
  formatRelativeTime as formatRelativeTimeBase,
  type BusinessNature,
} from "@autocore/utils"
import { instance } from "./instance"

/** Formatters bound to this install's locale and currency. Use these instead of the raw utils. */

export function formatMoney(amount: number | null | undefined, currency = instance.money.currency) {
  return formatCurrency(amount, currency, instance.locale.format)
}

export function formatListingPrice(
  nature: BusinessNature,
  price: number | { amount: number; currency?: string } | null | undefined
) {
  return formatPriceLabel(nature, price, {
    currency: instance.money.currency,
    locale: instance.locale.format,
  })
}

export function formatDate(date: string | Date) {
  return formatDateBase(date, instance.locale.format)
}

export function formatDateTime(date: string | Date) {
  return formatDateTimeBase(date, instance.locale.format)
}

export function formatRelativeTime(date: string | Date) {
  return formatRelativeTimeBase(date, instance.locale.format)
}
