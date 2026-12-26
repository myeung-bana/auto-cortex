import { z } from "zod"

const statuses = ["AVAILABLE", "RESERVED", "SOLD", "RENTED"] as const

/** An emptied number field means "no value" (null), not 0. */
const blankToNull = (value: unknown) => (value === "" ? null : value)
const optionalInt = z.preprocess(
  blankToNull,
  z.coerce
    .number({ invalid_type_error: "Enter a number" })
    .int("Use a whole number")
    .min(0, "Cannot be negative")
    .nullable()
    .optional()
)
const optionalAmount = z.preprocess(
  blankToNull,
  z.coerce
    .number({ invalid_type_error: "Enter a number" })
    .min(0, "Cannot be negative")
    .nullable()
    .optional()
)

export const ListingImageSchema = z.object({
  position: z.number().int().min(0),
  isCover: z.boolean(),
  storageFileId: z.string().nullable(),
  sourceUrl: z.string().min(1),
})

export const CreateListingSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200, "Use 200 characters or fewer"),
  make: z.string().min(1, "Make is required"),
  model: z.string().trim().min(1, "Model is required"),
  variant: z.string().optional(),
  year: z.coerce
    .number({ invalid_type_error: "Enter a year" })
    .int("Invalid year")
    .min(1900, "Invalid year")
    .max(new Date().getFullYear() + 1, "Invalid year"),
  bodyType: z.string().optional(),
  transmission: z.string().optional(),
  fuelType: z.string().optional(),
  exteriorColor: z.string().optional(),
  interiorColor: z.string().optional(),
  price: optionalAmount,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter code, such as HKD")
    .optional(),
  mileage: optionalInt,
  engineCc: optionalInt,
  engineSize: z.string().optional(),
  seats: optionalInt,
  doors: optionalInt,
  features: z.array(z.string()),
  images: z.array(ListingImageSchema).max(50, "A listing can have 50 photos").optional(),
  vin: z.string().optional(),
  status: z.enum(statuses),
  description: z.string().max(5000, "Use 5,000 characters or fewer").optional(),
})

export type CreateListingInput = z.infer<typeof CreateListingSchema>

export const UpdateListingSchema = CreateListingSchema

export type UpdateListingInput = z.infer<typeof UpdateListingSchema>
