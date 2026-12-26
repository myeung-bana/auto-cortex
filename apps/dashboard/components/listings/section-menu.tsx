"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@autocore/ui"
import { CircleAlert } from "lucide-react"
import { LISTING_SECTIONS, type ListingSectionId } from "@/lib/listings/sections"

export function scrollToSection(id: string) {
  const section = document.getElementById(id)
  if (!section) return
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  section.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" })
  section.focus({ preventScroll: true })
}

/** Stays in view beside the form (above it on small screens) and marks the current section. */
export function SectionMenu({ invalid }: { invalid: ListingSectionId[] }) {
  const [active, setActive] = useState<ListingSectionId>(LISTING_SECTIONS[0].id)
  const nav = useRef<HTMLElement>(null)
  const jumpingUntil = useRef(0)

  useEffect(() => {
    const scroller = nav.current?.closest("main")
    if (!scroller) return
    function update() {
      if (!scroller || Date.now() < jumpingUntil.current) return
      const line = scroller.getBoundingClientRect().top + scroller.clientHeight / 3
      const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
      const passed = LISTING_SECTIONS.filter(({ id }) => {
        const section = document.getElementById(id)
        return section !== null && section.getBoundingClientRect().top <= line
      })
      const current = atEnd && scroller.scrollTop > 0 ? LISTING_SECTIONS.at(-1) : passed.at(-1)
      if (current) setActive(current.id)
    }
    update()
    scroller.addEventListener("scroll", update, { passive: true })
    return () => scroller.removeEventListener("scroll", update)
  }, [])

  // On small screens the menu is a scrolling row: keep the current section visible in it.
  useEffect(() => {
    const row = nav.current?.querySelector("ul")
    const link = row?.querySelector<HTMLElement>("[aria-current]")
    if (row && link) row.scrollLeft = link.offsetLeft - row.clientWidth / 3
  }, [active])

  return (
    <nav
      ref={nav}
      aria-label="Listing sections"
      className="bg-background sticky top-0 z-20 -mx-2 min-w-0 px-2 py-2 lg:top-4 lg:mx-0 lg:self-start lg:p-0"
    >
      <ul className="relative flex gap-1 overflow-x-auto lg:flex-col">
        {LISTING_SECTIONS.map((section, index) => {
          const isActive = section.id === active
          return (
            <li key={section.id} className="shrink-0">
              <a
                href={`#${section.id}`}
                aria-current={isActive ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault()
                  jumpingUntil.current = Date.now() + 800
                  setActive(section.id)
                  scrollToSection(section.id)
                }}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <span aria-hidden className="text-xs tabular-nums opacity-70">
                  {index + 1}
                </span>
                {section.label}
                {invalid.includes(section.id) && (
                  <CircleAlert
                    aria-label="Needs attention"
                    className={cn("ml-auto h-4 w-4", !isActive && "text-destructive")}
                  />
                )}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
