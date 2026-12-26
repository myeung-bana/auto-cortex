import { useId } from "react"
import { Label } from "@autocore/ui"

interface ControlProps {
  id: string
  "aria-invalid": boolean
  "aria-describedby": string
}

/** Label and hint on the left, control on the right; stacked on a phone. */
export function SettingsRow({
  label,
  hint,
  error,
  children,
}: {
  label: string
  hint: string
  error?: string
  children: (props: ControlProps) => React.ReactNode
}) {
  const id = useId()
  return (
    <div className="grid gap-3 p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8">
      <div className="space-y-1">
        <Label htmlFor={id}>{label}</Label>
        <p id={`${id}-hint`} className="text-muted-foreground text-sm">
          {hint}
        </p>
      </div>
      <div className="min-w-0 space-y-2">
        {children({
          id,
          "aria-invalid": Boolean(error),
          "aria-describedby": error ? `${id}-hint ${id}-error` : `${id}-hint`,
        })}
        {error && (
          <p id={`${id}-error`} className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
