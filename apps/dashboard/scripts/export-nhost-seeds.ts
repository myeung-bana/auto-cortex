/**
 * Writes the fixtures as SQL for the Nhost backend.
 *
 *   npx tsx scripts/export-nhost-seeds.ts              demo seed only
 *   npx tsx scripts/export-nhost-seeds.ts --catalogue  also rewrite the catalogue migration
 *
 * Outputs (in auto-cortex-nhost/nhost/):
 * - seeds/default/001_autocore_demo.sql: demo spaces, clients, listings and activity.
 *   Local development only; never applied to a client's project.
 * - migrations/default/<CATALOGUE_MIGRATION>/: the shared taxonomy catalogue (makes,
 *   colours, features…) that every install gets. Once a release has shipped it, do not
 *   regenerate it: put catalogue changes in a new migration instead.
 */
import { createHash } from "node:crypto"
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import bodyTypes from "../lib/data/body-types.json"
import engineSizes from "../lib/data/engine-sizes.json"
import exteriorColors from "../lib/data/exterior-colors.json"
import features from "../lib/data/features.json"
import fuelTypes from "../lib/data/fuel-types.json"
import interiorColors from "../lib/data/interior-colors.json"
import makes from "../lib/data/makes.json"
import prices from "../lib/data/prices.json"
import transmissions from "../lib/data/transmissions.json"
import { ACTIVITY_EVENTS, BUSINESS_SPACES, CLIENTS, LISTINGS } from "../lib/mock/seed"

/** Must match the space ids in `functions/dev-seed-users.ts`. */
const SPACE_IDS: Record<string, string> = {
  "demo-motors": "5c746831-a2b2-5770-a977-be49339c73f7",
  "prestige-rentals": "8f0c2d6e-4b1a-5c3d-9e7f-1a2b3c4d5e6f",
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Stable UUID for fixture ids such as `client-1`, so re-running gives the same rows. */
function toUuid(id: string): string {
  if (SPACE_IDS[id]) return SPACE_IDS[id]
  if (UUID.test(id)) return id.toLowerCase()
  const hex = createHash("sha1").update(`autocore:${id}`).digest("hex").slice(0, 32).split("")
  hex[12] = "5"
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16)
  const h = hex.join("")
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

type Value = string | number | boolean | null | undefined | object

function literal(value: Value): string {
  if (value === null || value === undefined) return "NULL"
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL"
  if (typeof value === "boolean") return value ? "true" : "false"
  if (typeof value === "object") return `${literal(JSON.stringify(value))}::jsonb`
  return `'${value.replace(/'/g, "''")}'`
}

function insert(table: string, rows: Record<string, Value>[]) {
  if (rows.length === 0) return ""
  const columns = Object.keys(rows[0])
  const values = rows
    .map((row) => `  (${columns.map((column) => literal(row[column])).join(", ")})`)
    .join(",\n")
  return `INSERT INTO public.${table} (${columns.join(", ")}) VALUES\n${values}\nON CONFLICT (id) DO NOTHING;\n`
}

interface NamedJson {
  id: string
  business_space_id?: string | null
  slug: string
  name: { en: string; "zh-Hant"?: string }
  sort_order: number
  is_active: boolean
  [extra: string]: unknown
}

interface RangeJson {
  id: string
  slug: string
  label: { en: string; "zh-Hant"?: string }
  sort_order: number
  [extra: string]: unknown
}

function named(rows: NamedJson[], extras: string[]) {
  return rows.map((row) => ({
    id: row.id,
    business_space_id: row.business_space_id ? toUuid(row.business_space_id) : null,
    slug: row.slug,
    name_en: row.name.en,
    name_zh: row.name["zh-Hant"] ?? null,
    sort_order: row.sort_order,
    is_active: row.is_active,
    ...Object.fromEntries(extras.map((key) => [key, (row[key] as Value) ?? null])),
  }))
}

function range(rows: RangeJson[], extras: string[]) {
  return rows.map((row) => ({
    id: row.id,
    business_space_id: null,
    slug: row.slug,
    label_en: row.label.en,
    label_zh: row.label["zh-Hant"] ?? null,
    sort_order: row.sort_order,
    ...Object.fromEntries(extras.map((key) => [key, (row[key] as Value) ?? null])),
  }))
}

const CATALOGUE_MIGRATION = "1797647702000_core_catalogue"

const CATALOGUE: [string, Record<string, Value>[]][] = [
  ["taxonomy_makes", named(makes as NamedJson[], ["country", "logo_url"])],
  ["taxonomy_body_types", named(bodyTypes as NamedJson[], ["icon"])],
  ["taxonomy_transmissions", named(transmissions as NamedJson[], [])],
  ["taxonomy_fuel_types", named(fuelTypes as NamedJson[], ["is_electric", "requires_engine_size"])],
  ["taxonomy_exterior_colors", named(exteriorColors as NamedJson[], ["hex"])],
  ["taxonomy_interior_colors", named(interiorColors as NamedJson[], ["hex"])],
  ["taxonomy_features", named(features as NamedJson[], ["category", "icon"])],
  ["taxonomy_engine_sizes", range(engineSizes as RangeJson[], ["unit", "min_cc", "max_cc"])],
  ["taxonomy_prices", range(prices as RangeJson[], ["currency", "min", "max"])],
]

for (const [table, rows] of CATALOGUE) {
  const scoped = rows.filter((row) => row.business_space_id)
  if (scoped.length > 0) {
    throw new Error(`${table}: the catalogue must be global, but ${scoped.length} rows belong to a space`)
  }
}

const catalogueUp = [
  `-- Core taxonomy catalogue, shipped to every install.`,
  `-- Generated by apps/dashboard/scripts/export-nhost-seeds.ts --catalogue. Do not edit by hand;`,
  `-- once released, change the catalogue in a new migration instead of regenerating this one.`,
  "",
  ...CATALOGUE.map(([table, rows]) => insert(table, rows)),
].join("\n")

const catalogueDown = [
  "-- Removes the core catalogue rows added by up.sql (spaces' own rows are kept).",
  ...[...CATALOGUE].reverse().map(
    ([table, rows]) =>
      `DELETE FROM public.${table} WHERE id IN (${rows.map((row) => literal(row.id as string)).join(", ")});`
  ),
  "",
].join("\n")

const clientSpace = new Map(CLIENTS.map((client) => [client.id, client.businessSpaceId]))
const demoSpaceIds = BUSINESS_SPACES.map((space) => literal(toUuid(space.id))).join(", ")

const demo = [
  "-- Demo data for local development. Generated by apps/dashboard/scripts/export-nhost-seeds.ts.",
  "-- Do not edit by hand, and never apply it to a client's project.",
  "-- The taxonomy catalogue is a migration (" + CATALOGUE_MIGRATION + "), not part of this seed.",
  "-- Auth users are created separately by the local-only dev-seed-users function.",
  "",
  "BEGIN;",
  "",
  insert(
    "business_spaces",
    BUSINESS_SPACES.map((space) => ({
      id: toUuid(space.id),
      name: space.name,
      nature: space.nature,
      seat_limit: space.seatLimit,
      is_active: space.isActive,
      created_at: space.createdAt,
    }))
  ),
  insert(
    "clients",
    CLIENTS.map((client) => ({
      id: toUuid(client.id),
      business_space_id: toUuid(client.businessSpaceId),
      full_name: client.fullName,
      email: client.email?.toLowerCase() ?? null,
      phone: client.phone,
      address: client.address,
      notes: client.notes,
      is_archived: client.isArchived,
      created_at: client.createdAt,
      updated_at: client.updatedAt,
    }))
  ),
  insert(
    "listings",
    LISTINGS.map((listing) => ({
      id: toUuid(listing.id),
      business_space_id: toUuid(listing.businessSpaceId),
      slug: listing.slug,
      title: listing.title,
      make: listing.make,
      model: listing.model,
      variant: listing.variant,
      year: listing.year,
      body_type: listing.bodyType,
      transmission: listing.transmission,
      fuel_type: listing.fuelType,
      exterior_color: listing.exteriorColor,
      interior_color: listing.interiorColor,
      price: listing.price,
      mileage: listing.mileage,
      engine_cc: listing.engineCc,
      engine_size: listing.engineSize,
      seats: listing.seats,
      doors: listing.doors,
      features: listing.features,
      images: listing.images,
      description: listing.description,
      status: listing.status,
      vin: listing.vin,
      client_id:
        listing.clientId && clientSpace.get(listing.clientId) === listing.businessSpaceId
          ? toUuid(listing.clientId)
          : null,
      is_archived: listing.isArchived,
      created_at: listing.createdAt,
      updated_at: listing.updatedAt,
    }))
  ),
  "-- The insert triggers logged activity for every seeded row; keep the curated history instead.",
  `DELETE FROM public.activity_events WHERE business_space_id IN (${demoSpaceIds});`,
  insert(
    "activity_events",
    ACTIVITY_EVENTS.map((event) => ({
      id: toUuid(event.id),
      business_space_id: toUuid(event.businessSpaceId),
      type: event.type,
      description: event.description,
      created_at: event.createdAt,
    }))
  ),
  "COMMIT;",
  "",
].join("\n")

const here = dirname(fileURLToPath(import.meta.url))
const nhost = resolve(here, "../../../../auto-cortex-nhost/nhost")

function write(relative: string, content: string) {
  const target = resolve(nhost, relative)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, content)
  console.log(`Wrote ${target}`)
}

write("seeds/default/001_autocore_demo.sql", demo)
if (process.argv.includes("--catalogue")) {
  write(`migrations/default/${CATALOGUE_MIGRATION}/up.sql`, catalogueUp)
  write(`migrations/default/${CATALOGUE_MIGRATION}/down.sql`, catalogueDown)
}
