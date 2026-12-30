import { useEffect, useState } from "react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/presentation/components/ui/shadcn/dialog"
import { toolButton } from "../buttons"
import { fill, type About, type Shell } from "../i18n"

/** What the page asked the network for since it settled. */
function useRequestCount() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let observer: PerformanceObserver | undefined
    // The tool's own pieces arrive in the first seconds.
    const timer = setTimeout(() => {
      observer = new PerformanceObserver((list) => {
        const sent = list
          .getEntries()
          .filter((entry) => !/^(blob|data):/.test(entry.name))
        setCount((n) => n + sent.length)
      })
      observer.observe({ type: "resource" })
    }, 2000)
    return () => {
      clearTimeout(timer)
      observer?.disconnect()
    }
  }, [])
  return count
}

export function TrustDialog({
  t,
  open,
  onOpenChange,
}: {
  t: About & Shell
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const requests = useRequestCount()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{t.howTitle}</DialogTitle>
        <DialogDescription className="sr-only">{t.lead}</DialogDescription>
        <ol className="my-5 grid gap-4">
          {t.how.map(([title, text], i) => (
            <li key={title} className="grid grid-cols-[2rem_1fr] gap-x-3">
              <span className="row-span-2 grid size-8 place-items-center rounded-full bg-accent/15 font-bold text-accent">
                {i + 1}
              </span>
              <b>{title}</b>
              <span className="text-[13px] text-muted">{text}</span>
            </li>
          ))}
        </ol>
        <p className="mb-4 text-xs text-muted">
          {fill(t.requests, { n: requests })}
        </p>
        <DialogClose className={toolButton("default", "w-full")}>
          {t.close}
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
