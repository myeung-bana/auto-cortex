import type { CreateListingInput } from "@autocore/utils"

/** Sections of the listing form, in page order. `fields` decides where an error is shown. */
export const LISTING_SECTIONS = [
  {
    id: "vehicle",
    label: "Vehicle",
    hint: "What the car is. This is what buyers search for.",
    fields: ["title", "make", "model", "variant", "year", "bodyType", "vin"],
  },
  {
    id: "photos",
    label: "Photos",
    hint: "One featured image and a gallery. New photos are kept in the Media Library.",
    fields: ["images"],
  },
  {
    id: "specifications",
    label: "Specifications",
    hint: "Mileage, drivetrain, size and colours.",
    fields: [
      "mileage",
      "fuelType",
      "transmission",
      "engineSize",
      "engineCc",
      "seats",
      "doors",
      "exteriorColor",
      "interiorColor",
    ],
  },
  {
    id: "features",
    label: "Features",
    hint: "Equipment such as sunroof, leather seats and safety systems.",
    fields: ["features"],
  },
  {
    id: "description",
    label: "Description",
    hint: "The sales text for this car.",
    fields: ["description"],
  },
  {
    id: "price",
    label: "Price",
    hint: "What it costs.",
    fields: ["price", "currency"],
  },
  {
    id: "status",
    label: "Status",
    hint: "Where this car is in your sales. A draft is not published.",
    fields: ["status"],
  },
] as const satisfies readonly {
  id: string
  label: string
  hint: string
  fields: readonly (keyof CreateListingInput)[]
}[]

export type ListingSectionId = (typeof LISTING_SECTIONS)[number]["id"]
