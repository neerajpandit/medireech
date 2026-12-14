import { useEffect, useState } from 'react'

export function getRemaining(expiresAt, now = Date.now()) {
  const expiresAtMs = new Date(expiresAt).getTime()
  const remainingMs = Number.isNaN(expiresAtMs) ? 0 : Math.max(0, expiresAtMs - now)
  const totalSeconds = Math.floor(remainingMs / 1000)

  return {
    remainingMs,
    expired: remainingMs <= 0,
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  }
}

/*
  Remaining time is always derived from expiresAt. Rerenders and Strict Mode remounts
  do not restart the deadline.
*/
export function useCountdown(expiresAt) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [expiresAt])

  return getRemaining(expiresAt, now)
}
