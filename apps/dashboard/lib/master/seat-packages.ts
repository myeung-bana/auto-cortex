/**
 * Seat packages offered when creating a Business Space.
 * Unlimited is stored as a large integer because `seat_limit` is NOT NULL and must be >= 1.
 * Keep this in step with UNLIMITED_SEAT_LIMIT in platform-spaces.ts.
 */
export const UNLIMITED_SEAT_LIMIT = 100_000

export const SEAT_PACKAGE_LIMITS = [5, 20, UNLIMITED_SEAT_LIMIT] as const

export function isUnlimitedSeats(seatLimit: number) {
  return seatLimit >= UNLIMITED_SEAT_LIMIT
}

export function isSeatPackage(seatLimit: number) {
  return (SEAT_PACKAGE_LIMITS as readonly number[]).includes(seatLimit)
}

export function seatPackageOptions(current?: number) {
  const options: { value: number; label: string }[] = [
    { value: 5, label: "5 seats" },
    { value: 20, label: "20 seats" },
    { value: UNLIMITED_SEAT_LIMIT, label: "Unlimited" },
  ]
  if (current != null && !isSeatPackage(current)) {
    options.unshift({ value: current, label: `Current (${current} seats)` })
  }
  return options
}

export function formatSeatLimit(seatLimit: number) {
  return isUnlimitedSeats(seatLimit) ? "Unlimited" : `${seatLimit} seats`
}

export function formatSeatRatio(seatsUsed: number, seatLimit: number) {
  return isUnlimitedSeats(seatLimit) ? `${seatsUsed} / Unlimited` : `${seatsUsed} / ${seatLimit}`
}

export function formatSeatUsage(seatsUsed: number, seatLimit: number) {
  if (isUnlimitedSeats(seatLimit)) {
    const noun = seatsUsed === 1 ? "seat" : "seats"
    return `${seatsUsed} ${noun} in use · Unlimited`
  }
  return `${seatsUsed} of ${seatLimit} seats in use`
}
