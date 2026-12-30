import { useEffect, useSyncExternalStore } from "react"

/** Chromium's own event, not yet in the DOM types. */
interface InstallPrompt extends Event {
  prompt(): Promise<void>
}

let pending: InstallPrompt | null = null
const listeners = new Set<() => void>()
const announce = () => listeners.forEach((listener) => listener())

// Outside React: the browser may offer before the page has hydrated.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault()
    pending = event as InstallPrompt
    announce()
  })
  window.addEventListener("appinstalled", () => {
    pending = null
    announce()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("online", listener)
  window.addEventListener("offline", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("online", listener)
    window.removeEventListener("offline", listener)
  }
}

/** iPhones have no prompt: the share menu is the only way. */
const needsHint = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) &&
  !window.matchMedia("(display-mode: standalone)").matches

export function useOffline(onReady: () => void) {
  const offline = useSyncExternalStore(
    subscribe,
    () => !navigator.onLine,
    () => false
  )
  const prompt = useSyncExternalStore(
    subscribe,
    () => pending,
    () => null
  )
  const hint = useSyncExternalStore(subscribe, needsHint, () => false)

  useEffect(() => {
    // The dev server has no worker to register.
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return
    const first = !navigator.serviceWorker.controller
    void navigator.serviceWorker
      .register("/limpa-log-sw.js")
      .catch(() => undefined)
    if (!first) return
    navigator.serviceWorker.addEventListener("controllerchange", onReady, {
      once: true,
    })
    return () =>
      navigator.serviceWorker.removeEventListener("controllerchange", onReady)
  }, [onReady])

  function install() {
    void pending?.prompt()
    pending = null
    announce()
  }

  return { offline, installable: !!prompt || hint, ios: !prompt, install }
}
