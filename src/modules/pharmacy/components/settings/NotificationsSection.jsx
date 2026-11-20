import { useState } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'

const GROUPS = [
  {
    title: 'Reservations',
    items: [
      { key: 'newReservation', label: 'New reservation request' },
      { key: 'reservationExpiry', label: 'Reservation expiry reminder' },
      { key: 'reservationAccepted', label: 'Reservation accepted' },
    ],
  },
  {
    title: 'Inventory',
    items: [
      { key: 'lowStock', label: 'Low-stock alert' },
      { key: 'expiringBatch', label: 'Expiring batch alert' },
    ],
  },
  {
    title: 'Verification',
    items: [{ key: 'verificationUpdate', label: 'Pharmacy verification update' }],
  },
]

export function NotificationsSection({ preferences, onSave }) {
  const [values, setValues] = useState(preferences)
  const dirty = JSON.stringify(values) !== JSON.stringify(preferences)

  const toggle = (key) => setValues((current) => ({ ...current, [key]: !current[key] }))

  return (
    <Card title="Notification preferences" description="In-app toggles for this pharmacy session.">
      <div className="mb-4 rounded-lg border border-line bg-canvas px-4 py-3 text-sm text-muted">
        Email, SMS and WhatsApp channels are <span className="font-medium text-ink">Coming soon</span>. Disabled
        channels do not deliver notifications.
      </div>
      <div className="space-y-6">
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className="text-sm font-semibold text-ink">{group.title}</h3>
            <ul className="mt-3 space-y-3">
              {group.items.map((item) => (
                <li key={item.key} className="flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-3">
                  <span className="text-sm text-ink">{item.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={values[item.key]}
                    onClick={() => toggle(item.key)}
                    className={`relative h-6 w-11 rounded-full transition ${values[item.key] ? 'bg-primary' : 'bg-neutral-soft'}`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface transition ${values[item.key] ? 'left-5' : 'left-0.5'}`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {dirty ? <p className="mt-4 text-sm text-pending">Unsaved preference changes.</p> : null}
      <Button className="mt-4" onClick={() => onSave(values)}>
        Save preferences
      </Button>
    </Card>
  )
}
