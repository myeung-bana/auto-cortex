import { Check, TriangleAlert } from "lucide-react"
import { Badge } from "@autocore/ui"
import type { ScannedValue } from "@/lib/data/types"

/** These hold a list's code, not words to show. */
const LIST_FIELDS = ["make", "bodyType", "fuelType", "exteriorColor"]

const ToCheck = () => (
  <Badge variant="outline" className="border-foreground gap-1">
    <TriangleAlert className="h-3 w-3" />
    Check
  </Badge>
)

/** What the document said about one field, shown under it. */
export function ScanMark({ id, scanned, current }: { id: string; scanned: ScannedValue; current: unknown }) {
  const { field, printed, value, status, note } = scanned
  const filled = current !== undefined && current !== null && current !== ""
  const differs = value !== null && String(current ?? "") !== String(value)
  /** Staff chose something for a value that had no match. */
  const settled = value === null && filled

  return (
    <div id={id} className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {status === "NOT_ON_DOCUMENT" ? (
        !filled && <Badge variant="outline" className="text-muted-foreground">Not on document</Badge>
      ) : differs ? (
        <ToCheck />
      ) : settled ? null : status === "CHECK" ? (
        <ToCheck />
      ) : (
        <Badge variant="secondary" className="gap-1">
          <Check className="h-3 w-3" />
          Matched
        </Badge>
      )}
      {printed && <span className="min-w-0 break-words">Document: {printed}</span>}
      {status !== "NOT_ON_DOCUMENT" && !settled && (differs || note) && (
        <span className="basis-full">
          {differs
            ? LIST_FIELDS.includes(field)
              ? "Your value is different from the document."
              : printed
                ? `Your value is different. The document would give ${value}.`
                : `Your value was kept. Suggested: ${value}.`
            : note}
        </span>
      )}
    </div>
  )
}
