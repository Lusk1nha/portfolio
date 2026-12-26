import { Suspense, useEffect, useRef, useState, type ReactNode } from "react"

/**
 * Mounts lazy children once they come near the viewport. Reserves their height
 * up front so nothing shifts when they load.
 */
export function WhenVisible({
  height,
  children,
}: {
  height: number
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setVisible(true)
        observer.disconnect()
      },
      { rootMargin: "200px" }
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} style={{ minHeight: height }}>
      {visible && <Suspense fallback={null}>{children}</Suspense>}
    </div>
  )
}
