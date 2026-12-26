import type { BusinessNature, StockStatus } from "@autocore/utils"

/** Statuses a listing in stock can have in this kind of business. A listing may also be a draft. */
export function stockStatuses(nature: BusinessNature): StockStatus[] {
  return nature === "SECOND_HAND_DEALER"
    ? ["AVAILABLE", "RESERVED", "SOLD"]
    : ["AVAILABLE", "RENTED"]
}
