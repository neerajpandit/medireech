import { DAY_ORDER } from '../../data/approvedPharmacies.mock'

const DAY_LABELS = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

export function OperatingHoursDisplay({ operatingHours }) {
  return (
    <ul className="space-y-2 text-sm">
      {DAY_ORDER.map((day) => {
        const schedule = operatingHours[day]
        return (
          <li key={day} className="flex justify-between gap-4 border-b border-line pb-2 last:border-b-0">
            <span className="text-muted">{DAY_LABELS[day]}</span>
            <span className="text-ink">
              {!schedule?.open ? 'Closed' : `${schedule.opensAt} – ${schedule.closesAt}`}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
