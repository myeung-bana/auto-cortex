import { RefreshOnFocus } from "@/components/actions/refresh-on-focus"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RefreshOnFocus />
      {children}
    </>
  )
}
