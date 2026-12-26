"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Button,
  Card,
  CardContent,
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@autocore/ui"
import { generalSettingsSchema, type GeneralSettingsInput } from "@autocore/utils"
import { toast } from "@/lib/toast"
import { SettingsRow } from "@/components/settings/settings-row"
import { saveGeneralSettingsAction } from "@/lib/actions/settings"
import { instance } from "@/lib/instance"
import type { TimeZoneGroup } from "@/lib/settings/time-zones"
import { useLeaveWarning } from "@/lib/use-leave-warning"

interface GeneralSettingsFormProps {
  defaultValues: GeneralSettingsInput
  timeZones: TimeZoneGroup[]
  /** Staff see the settings but cannot change them. */
  readOnly: boolean
}

export function GeneralSettingsForm({
  defaultValues,
  timeZones,
  readOnly,
}: GeneralSettingsFormProps) {
  const form = useForm<GeneralSettingsInput>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues,
  })
  const { register, watch, setValue, formState } = form
  const { errors, isDirty, isSubmitting } = formState
  useLeaveWarning(isDirty && !isSubmitting)

  const timezone = watch("timezone")
  const known = timeZones.flatMap((group) => group.zones)
  const deviceZone = useDeviceZone()
  const deviceOption = known.find((zone) => zone.value === deviceZone)

  function setTimezone(value: string) {
    setValue("timezone", value, { shouldDirty: true, shouldValidate: true })
  }

  async function save(values: GeneralSettingsInput) {
    try {
      const { error } = await saveGeneralSettingsAction(values)
      if (error) {
        toast.error(error)
        return
      }
      form.reset(values)
      toast.success("Settings saved")
    } catch {
      toast.error("The settings could not be saved")
    }
  }

  return (
    <form onSubmit={form.handleSubmit(save)} className="max-w-4xl">
      <Card>
        <CardContent className="divide-y p-0">
          <SettingsRow
            label="Business space name"
            hint="Your team sees this at the top of every page."
            error={errors.name?.message}
          >
            {(props) => (
              <Input
                {...props}
                {...register("name")}
                readOnly={readOnly}
                className={readOnly ? "bg-muted" : undefined}
                autoComplete="organization"
              />
            )}
          </SettingsRow>
          <SettingsRow
            label="Site title"
            hint="The name of your public website. Leave it blank to use the business space name."
            error={errors.siteTitle?.message}
          >
            {(props) => (
              <Input
                {...props}
                {...register("siteTitle")}
                readOnly={readOnly}
                className={readOnly ? "bg-muted" : undefined}
                placeholder={watch("name")}
              />
            )}
          </SettingsRow>
          <SettingsRow
            label="Tagline"
            hint="In a few words, what your business is about."
            error={errors.tagline?.message}
          >
            {(props) => (
              <Input
                {...props}
                {...register("tagline")}
                readOnly={readOnly}
                className={readOnly ? "bg-muted" : undefined}
                placeholder={readOnly ? undefined : "e.g. Quality used cars since 1998"}
              />
            )}
          </SettingsRow>
          <SettingsRow
            label="Timezone"
            hint="Dates and times across this business space use it."
            error={errors.timezone?.message}
          >
            {(props) => (
              <>
                <Select value={timezone} onValueChange={setTimezone} disabled={readOnly}>
                  <SelectTrigger {...props}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeZones.map((group) => (
                      <SelectGroup key={group.region}>
                        <SelectLabel>{group.region}</SelectLabel>
                        {group.zones.map((zone) => (
                          <SelectItem key={zone.value} value={zone.value}>
                            {zone.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
                  <LocalTime timeZone={timezone} />
                  {!readOnly && deviceOption && deviceOption.value !== timezone && (
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto p-0"
                      onClick={() => setTimezone(deviceOption.value)}
                    >
                      Use this device&apos;s: {deviceOption.label}
                    </Button>
                  )}
                </div>
              </>
            )}
          </SettingsRow>
        </CardContent>
      </Card>

      {!readOnly && (
        <div className="bg-card sticky bottom-2 z-20 mt-6 flex items-center justify-between gap-4 rounded-lg border p-3 shadow-sm">
          <p className="text-muted-foreground text-sm" aria-live="polite">
            {isDirty ? "Unsaved changes" : "No unsaved changes"}
          </p>
          <div className="flex gap-2">
            {isDirty && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => form.reset()}
              >
                Discard
              </Button>
            )}
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>
      )}
    </form>
  )
}

/** Known only in the browser, so it is empty on the first render. */
function useDeviceZone() {
  const [zone, setZone] = useState<string>()
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone), [])
  return zone
}

function LocalTime({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<Date>()
  useEffect(() => {
    setNow(new Date())
    const timer = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])
  const time =
    now &&
    new Intl.DateTimeFormat(instance.locale.format, {
      timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    }).format(now)
  return <p className="text-muted-foreground">Local time: {time ?? "…"}</p>
}
