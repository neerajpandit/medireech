const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

function minutesFromTime(value) {
  if (!value) return null
  const [h, m] = value.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  return h * 60 + m
}

export function deriveOperatingStatus(operatingHours, now = new Date()) {
  const dayKey = DAY_KEYS[now.getDay()]
  const day = operatingHours?.[dayKey]
  if (!day?.open) {
    return { label: 'Closed today', tone: 'neutral', detail: 'No operating hours configured for today.' }
  }
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const opens = minutesFromTime(day.opensAt)
  const closes = minutesFromTime(day.closesAt)
  if (opens == null || closes == null) {
    return { label: 'Hours not set', tone: 'pending', detail: 'Update opening and closing times in profile.' }
  }
  if (currentMinutes >= opens && currentMinutes < closes) {
    return {
      label: 'Open now',
      tone: 'success',
      detail: `Today ${day.opensAt} – ${day.closesAt}`,
    }
  }
  return {
    label: 'Closed now',
    tone: 'neutral',
    detail: `Today’s hours: ${day.opensAt} – ${day.closesAt}`,
  }
}

export function formatOperatingDaysSummary(operatingHours) {
  return DAY_KEYS.filter((key) => operatingHours?.[key]?.open)
    .map((key) => key.charAt(0).toUpperCase() + key.slice(1))
    .join(', ')
}
