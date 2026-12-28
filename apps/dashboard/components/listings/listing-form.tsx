"use client"

import { useEffect, useId, useRef, useState } from "react"
import { useForm, type FieldErrors, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  cn,
} from "@autocore/ui"
import {
  CreateListingSchema,
  type CreateListingInput,
  LISTING_STATUS_LABELS,
  type BusinessNature,
  type ListingStatus,
} from "@autocore/utils"
import { ChangedNotice } from "@/components/actions/changed-notice"
import { toast } from "@/lib/toast"
import { ListingStatusBadge } from "@/components/listings/listing-status-badge"
import { FeatureCheckboxes } from "@/components/listings/feature-checkboxes"
import { PhotosField } from "@/components/listings/photos-field"
import { ScanMark } from "@/components/listings/scan-mark"
import { SectionMenu, scrollToSection } from "@/components/listings/section-menu"
import type { DocumentScan } from "@/lib/data/types"
import { instance, mileageLabel } from "@/lib/instance"
import { isRedirect } from "@/lib/is-redirect"
import { toImages, toPhotos } from "@/lib/listings/photos"
import { LISTING_SECTIONS, type ListingSectionId } from "@/lib/listings/sections"
import { stockStatuses } from "@/lib/listings/statuses"
import type { SaveResult } from "@/lib/save-result"
import type { ListingOption } from "@/lib/taxonomies/types"
import { useLeaveWarning } from "@/lib/use-leave-warning"
import { useRecordVersion } from "@/lib/use-record-version"

export interface ListingFormOptions {
  makes: ListingOption[]
  bodyTypes: ListingOption[]
  transmissions: ListingOption[]
  fuelTypes: ListingOption[]
  exteriorColors: ListingOption[]
  interiorColors: ListingOption[]
  features: ListingOption[]
  engineSizes: ListingOption[]
}

interface ListingFormProps {
  nature: BusinessNature
  options: ListingFormOptions
  defaultValues?: Partial<CreateListingInput>
  /** False when the Media Library is switched off for this space. */
  mediaLibrary: boolean
  /** The version the values come from, when editing. */
  updatedAt?: string
  /** Values read from a document, for a new listing. It is then saved as a draft. */
  scan?: DocumentScan | null
  /** Returns why the listing was not saved. A redirect ends the form. */
  onSubmit: (values: CreateListingInput, expectedUpdatedAt?: string) => Promise<SaveResult | void>
  submitLabel: string
}

const STATUS_HINTS: Record<ListingStatus, string> = {
  DRAFT: "Not published. Only your team sees it.",
  AVAILABLE: "Published and ready for customers.",
  RESERVED: "Held for a customer.",
  SOLD: "Sold and no longer for sale.",
  RENTED: "Out with a customer.",
}

type SelectField =
  | "make"
  | "bodyType"
  | "transmission"
  | "fuelType"
  | "exteriorColor"
  | "interiorColor"
  | "engineSize"

/** The add and edit form of a listing: one page of sections, saved together. */
export function ListingForm({
  nature,
  options,
  defaultValues,
  mediaLibrary,
  updatedAt,
  scan,
  onSubmit,
  submitLabel,
}: ListingFormProps) {
  const form = useForm<CreateListingInput>({
    resolver: zodResolver(CreateListingSchema) as Resolver<CreateListingInput>,
    shouldFocusError: false,
    defaultValues: {
      title: "",
      make: "",
      model: "",
      variant: "",
      year: new Date().getFullYear(),
      bodyType: "",
      transmission: "",
      fuelType: "",
      exteriorColor: "",
      interiorColor: "",
      engineSize: "",
      currency: instance.money.currency,
      features: [],
      images: [],
      vin: "",
      status: "AVAILABLE",
      description: "",
      ...defaultValues,
    },
  })
  const { register, setValue, getValues, watch, formState } = form
  const { errors, dirtyFields, isDirty, isSubmitting, isSubmitted } = formState
  const record = useRecordVersion(updatedAt)
  const [uploading, setUploading] = useState(false)
  useLeaveWarning((isDirty || uploading) && !isSubmitting)

  // A photo dropped beside the boxes would otherwise replace the page with that file.
  useEffect(() => {
    function ignore(event: DragEvent) {
      if (event.dataTransfer?.types.includes("Files")) event.preventDefault()
    }
    window.addEventListener("dragover", ignore)
    window.addEventListener("drop", ignore)
    return () => {
      window.removeEventListener("dragover", ignore)
      window.removeEventListener("drop", ignore)
    }
  }, [])

  /** What a document put in each field, to tell it from what staff typed. */
  const fromScan = useRef(new Map<string, string>())
  /** The chassis number staff confirmed. Changing it means confirming again. */
  const [confirmedVin, setConfirmedVin] = useState<string | null>(null)
  const [vinReminder, setVinReminder] = useState(false)

  useEffect(() => {
    if (!scan) return
    for (const { field, value } of scan.values) {
      const current = String(getValues(field) ?? "")
      const typed = field in dirtyFields && current !== "" && fromScan.current.get(field) !== current
      if (typed) continue
      // An unread year must not stay on this year, which the empty form starts with.
      if (value === null && field !== "year" && !fromScan.current.has(field)) continue
      fromScan.current.set(field, String(value ?? ""))
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setValue(field, (value ?? "") as any, { shouldDirty: true })
    }
    setValue("status", "DRAFT", { shouldDirty: true })
    setConfirmedVin(null)
    // Only a new document may fill the form again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan])

  const vin = watch("vin") ?? ""
  const vinToConfirm = Boolean(vin && scan?.values.some((item) => item.field === "vin" && item.value !== null))
  const vinConfirmed = !vinToConfirm || confirmedVin === vin

  const mark = (name: keyof CreateListingInput) => {
    const scanned = scan?.values.find((item) => item.field === name)
    return scanned && ((id: string) => <ScanMark id={id} scanned={scanned} current={watch(name)} />)
  }

  function set<K extends keyof CreateListingInput>(name: K, value: CreateListingInput[K]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setValue(name, value as any, { shouldDirty: true, shouldValidate: isSubmitted })
  }

  const publish = form.handleSubmit(
    (values) => save({ ...values, status: "AVAILABLE" }, "Listing saved and published"),
    showFirstError
  )

  async function save(values: CreateListingInput, message = "Listing saved") {
    if (!vinConfirmed) {
      setVinReminder(true)
      toast.error("Confirm the chassis number first")
      const box = document.getElementById("confirm-vin")
      box?.scrollIntoView({ block: "center" })
      box?.focus({ preventScroll: true })
      return
    }
    try {
      const result = await onSubmit(values, record.version)
      if (result?.changed) {
        record.refuse()
        return
      }
      if (result?.error) {
        toast.error(result.error)
        return
      }
      record.saved(result?.updatedAt)
      form.reset(values)
      toast.success(message)
    } catch (error) {
      if (isRedirect(error)) throw error
      toast.error("The listing could not be saved")
    }
  }

  /** Keeps what the other person changed, except in the fields changed here. */
  async function saveOverLatest(values: CreateListingInput) {
    const mine = Object.fromEntries(
      Object.entries(values).filter(
        // The currency is stored with the price, so they are sent together.
        ([name]) => name in dirtyFields || (name === "price" && "currency" in dirtyFields) ||
          (name === "currency" && "price" in dirtyFields)
      )
    ) as CreateListingInput
    try {
      const result = await onSubmit(mine)
      if (result?.error) {
        toast.error(result.error)
        return
      }
      // The other fields still show the old version.
      form.reset(values)
      window.location.reload()
    } catch {
      toast.error("The listing could not be saved")
    }
  }

  function showFirstError(found: FieldErrors<CreateListingInput>) {
    const [first] = invalidSections(found)
    toast.error("Some fields need attention")
    if (!first) return
    scrollToSection(first)
    // The fields are marked invalid on the next render.
    setTimeout(() => {
      document
        .getElementById(first)
        ?.querySelector<HTMLElement>("[aria-invalid=true]")
        ?.focus({ preventScroll: true })
    }, 50)
  }

  const statuses: ListingStatus[] = ["DRAFT", ...stockStatuses(nature)]
  const status = watch("status")
  if (!statuses.includes(status)) statuses.push(status)

  const text = (name: keyof CreateListingInput, label: string, placeholder?: string) => (
    <Field label={label} error={errors[name]?.message} mark={mark(name)}>
      {(props) => <Input placeholder={placeholder} {...props} {...register(name)} />}
    </Field>
  )
  const number = (name: keyof CreateListingInput, label: string) => (
    <Field label={label} error={errors[name]?.message} mark={mark(name)}>
      {(props) => <Input type="number" step="any" {...props} {...register(name)} />}
    </Field>
  )
  const select = (name: SelectField, label: string, items: ListingOption[], required = false) => (
    <Field label={label} error={errors[name]?.message} mark={mark(name)}>
      {(props) => (
        <SlugSelect
          {...props}
          value={watch(name)}
          options={items}
          onChange={(value) => set(name, value)}
          allowEmpty={!required}
        />
      )}
    </Field>
  )

  return (
    <form
      onSubmit={form.handleSubmit((values) => save(values), showFirstError)}
      className="grid grid-cols-1 gap-4 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-8"
    >
      <SectionMenu invalid={invalidSections(errors)} />

      <div className="min-w-0 space-y-6">
        <Section id="vehicle">
          {text("title", "Listing title *", "AUDI Q2 35 TFSI")}
          <div className="grid gap-4 sm:grid-cols-2">
            {select("make", "Make *", options.makes, true)}
            {text("model", "Model *")}
            {text("variant", "Variant")}
            {number("year", "Year *")}
            {select("bodyType", "Body type", options.bodyTypes)}
            {text("vin", "Chassis no. / VIN")}
          </div>
          {vinToConfirm && (
            <div
              className={cn(
                "space-y-1 rounded-md border p-3 text-sm",
                vinReminder && !vinConfirmed && "border-destructive"
              )}
            >
              <label className="flex items-start gap-3">
                <input
                  id="confirm-vin"
                  type="checkbox"
                  className="accent-primary mt-0.5 h-4 w-4 shrink-0"
                  checked={vinConfirmed}
                  aria-describedby={vinReminder && !vinConfirmed ? "confirm-vin-error" : undefined}
                  onChange={(event) => setConfirmedVin(event.target.checked ? vin : null)}
                />
                <span className="min-w-0">
                  I compared the chassis number{" "}
                  <span className="break-all font-mono font-medium">{vin}</span> with the document,
                  character by character.
                </span>
              </label>
              {vinReminder && !vinConfirmed && (
                <p id="confirm-vin-error" className="text-destructive">
                  Confirm the chassis number, or clear it, before saving.
                </p>
              )}
            </div>
          )}
        </Section>

        <Section id="photos">
          <PhotosField
            images={watch("images") ?? []}
            onChange={(change) =>
              set("images", toImages(change(toPhotos(getValues("images") ?? []))))
            }
            mediaLibrary={mediaLibrary}
            onUploadingChange={setUploading}
          />
          {errors.images && (
            <p className="text-destructive text-sm">
              {errors.images.message ?? "One of the photos cannot be saved"}
            </p>
          )}
        </Section>

        <Section id="specifications">
          <div className="grid gap-4 sm:grid-cols-2">
            {number("mileage", mileageLabel())}
            {select("fuelType", "Fuel type", options.fuelTypes)}
            {select("transmission", "Transmission", options.transmissions)}
            {select("engineSize", "Engine size", options.engineSizes)}
            {number("engineCc", "Engine capacity (cc)")}
            {number("seats", "Seats")}
            {number("doors", "Doors")}
            {select("exteriorColor", "Exterior colour", options.exteriorColors)}
            {select("interiorColor", "Interior colour", options.interiorColors)}
          </div>
        </Section>

        <Section id="features">
          <FeatureCheckboxes
            features={options.features}
            selected={watch("features") ?? []}
            onChange={(next) => set("features", next)}
          />
        </Section>

        <Section id="description">
          <Field label="Sales text" error={errors.description?.message}>
            {(props) => <Textarea rows={8} {...props} {...register("description")} />}
          </Field>
        </Section>

        <Section id="price">
          <div className="grid gap-4 sm:grid-cols-2">
            {number("price", nature === "LUXURY_CAR_RENTAL" ? "Daily rate" : "Asking price")}
            {text("currency", "Currency")}
          </div>
        </Section>

        <Section id="status">
          {scan ? (
            <p className="text-sm">
              A listing made from a document is saved as a draft. You can publish it after saving.
            </p>
          ) : (
            <div role="radiogroup" aria-label="Status" className="grid gap-3 sm:grid-cols-2">
              {statuses.map((item) => (
                <label
                  key={item}
                  className={cn(
                    "has-[:focus-visible]:ring-ring flex cursor-pointer items-start gap-3 rounded-md border p-3 has-[:focus-visible]:ring-2",
                    status === item && "border-primary bg-accent"
                  )}
                >
                  <input
                    type="radio"
                    name="listing-status"
                    value={item}
                    checked={status === item}
                    onChange={() => set("status", item)}
                    className="accent-primary mt-1 focus:outline-none"
                  />
                  <span>
                    <span className="block text-sm font-medium">{LISTING_STATUS_LABELS[item]}</span>
                    <span className="text-muted-foreground block text-sm">{STATUS_HINTS[item]}</span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </Section>

        {record.changed && !isSubmitting && (
          <div className="sticky bottom-20 z-20">
            <ChangedNotice
              record="listing"
              canOverwrite={isDirty}
              pending={uploading}
              onOverwrite={form.handleSubmit(saveOverLatest, showFirstError)}
            />
          </div>
        )}

        <div className="bg-card sticky bottom-2 z-20 flex items-center justify-between gap-4 rounded-lg border p-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <ListingStatusBadge status={status} />
            <p className="text-muted-foreground text-sm" aria-live="polite">
              {uploading
                ? "Uploading photos..."
                : isSubmitting
                  ? "Saving..."
                  : isDirty
                    ? "Unsaved changes"
                    : "No unsaved changes"}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="submit"
              variant={status === "DRAFT" && !scan ? "outline" : "default"}
              disabled={isSubmitting || uploading || record.changed}
            >
              {submitLabel}
            </Button>
            {status === "DRAFT" && !scan && (
              <Button
                type="button"
                disabled={isSubmitting || uploading || record.changed}
                onClick={publish}
              >
                Save and publish
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  )
}

function invalidSections(errors: FieldErrors<CreateListingInput>): ListingSectionId[] {
  return LISTING_SECTIONS.filter((section) => section.fields.some((field) => errors[field])).map(
    (section) => section.id
  )
}

function Section({ id, children }: { id: ListingSectionId; children: React.ReactNode }) {
  const section = LISTING_SECTIONS.find((item) => item.id === id)!
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-16 focus:outline-none lg:scroll-mt-4"
    >
      <Card>
        <CardHeader>
          <CardTitle id={`${id}-heading`} className="text-lg">
            {section.label}
          </CardTitle>
          <p className="text-muted-foreground text-sm">{section.hint}</p>
        </CardHeader>
        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
    </section>
  )
}

interface ControlProps {
  id: string
  "aria-invalid": boolean
  "aria-describedby"?: string
}

function Field({
  label,
  error,
  mark,
  children,
}: {
  label: string
  error?: string
  /** What a scanned document said about this field. */
  mark?: (id: string) => React.ReactNode
  children: (props: ControlProps) => React.ReactNode
}) {
  const id = useId()
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby":
          [error && `${id}-error`, mark && `${id}-mark`].filter(Boolean).join(" ") || undefined,
      })}
      {mark?.(`${id}-mark`)}
      {error && (
        <p id={`${id}-error`} className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  )
}

function SlugSelect({
  value,
  options,
  onChange,
  allowEmpty,
  ...props
}: ControlProps & {
  value?: string
  options: ListingOption[]
  onChange: (value: string) => void
  allowEmpty: boolean
}) {
  const offered = options.filter((option) => !option.hidden || option.slug === value)
  const items =
    value && !offered.some((option) => option.slug === value)
      ? [{ slug: value, label: value }, ...offered]
      : offered

  return (
    <Select
      value={value || (allowEmpty ? "none" : "")}
      onValueChange={(next) => onChange(next === "none" ? "" : next)}
    >
      <SelectTrigger {...props}>
        <SelectValue placeholder="Select" />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty && <SelectItem value="none">None</SelectItem>}
        {items.map((option) => (
          <SelectItem key={option.slug} value={option.slug}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
