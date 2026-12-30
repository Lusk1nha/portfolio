interface Answer<T> {
  id: number
  answer?: T
  failed?: boolean
}

/** Questions to a worker, each one with its answer. It starts at the first. */
export function askWorker<Question extends object, T>(start: () => Worker) {
  let worker: Worker | null = null
  let lastId = 0
  const waiting = new Map<
    number,
    { resolve: (answer: T) => void; reject: (reason: Error) => void }
  >()

  function fail(reason: string) {
    for (const { reject } of waiting.values()) reject(new Error(reason))
    waiting.clear()
    worker?.terminate()
    worker = null
  }

  function begin() {
    const next = start()
    next.onmessage = ({ data }: MessageEvent<Answer<T>>) => {
      const request = waiting.get(data.id)
      waiting.delete(data.id)
      if (data.failed) request?.reject(new Error("worker could not do it"))
      else request?.resolve(data.answer as T)
    }
    next.onerror = () => fail("worker failed")
    return next
  }

  return {
    ask(question: Question): Promise<T> {
      const id = ++lastId
      return new Promise((resolve, reject) => {
        waiting.set(id, { resolve, reject })
        worker ??= begin()
        worker.postMessage({ id, ...question })
      })
    },
    dispose: () => fail("disposed"),
  }
}
