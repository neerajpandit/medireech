export function createDebouncedCallback(fn, delayMs) {
  let handle = null
  let latestId = 0

  const cancel = () => {
    if (handle != null) {
      window.clearTimeout(handle)
      handle = null
    }
  }

  const schedule = (...args) => {
    cancel()
    const callId = ++latestId
    return new Promise((resolve) => {
      handle = window.setTimeout(async () => {
        handle = null
        if (callId !== latestId) {
          resolve({ skipped: true })
          return
        }
        const result = await fn(...args)
        if (callId === latestId) {
          resolve({ skipped: false, result })
        } else {
          resolve({ skipped: true })
        }
      }, delayMs)
    })
  }

  return { schedule, cancel }
}