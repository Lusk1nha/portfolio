/**
 * Everything a scene has to give back, written down where it is taken. It is
 * given back in the opposite order, once.
 */
export function createScope() {
  const undo: (() => void)[] = []

  return {
    defer: (action: () => void) => void undo.push(action),
    own<T extends { dispose(): void }>(resource: T): T {
      undo.push(() => resource.dispose())
      return resource
    },
    listen<E extends Event>(
      target: EventTarget,
      type: string,
      listener: (event: E) => void
    ) {
      target.addEventListener(type, listener as EventListener)
      undo.push(() =>
        target.removeEventListener(type, listener as EventListener)
      )
    },
    dispose() {
      while (undo.length > 0) undo.pop()!()
    },
  }
}

export type Scope = ReturnType<typeof createScope>
