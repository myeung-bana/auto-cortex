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

export function formatDate(date: string | Date, timeZone = instance.locale.timeZone) {
  return formatDateBase(date, instance.locale.format, timeZone)
}

export function formatDateTime(date: string | Date, timeZone = instance.locale.timeZone) {
  return formatDateTimeBase(date, instance.locale.format, timeZone)
}

export function formatRelativeTime(date: string | Date, timeZone = instance.locale.timeZone) {
  return formatRelativeTimeBase(date, instance.locale.format, timeZone)
}
