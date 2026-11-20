import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { Input } from '../../../../components/ui/Input'
import { operatingHoursSchema } from '../../utils/settingsSchemas'

const DAYS = [
  ['monday', 'Monday'],
  ['tuesday', 'Tuesday'],
  ['wednesday', 'Wednesday'],
  ['thursday', 'Thursday'],
  ['friday', 'Friday'],
  ['saturday', 'Saturday'],
  ['sunday', 'Sunday'],
]

export function OperatingHoursSection({ operatingHours, onSave }) {
  const [formError, setFormError] = useState(null)
  const form = useForm({ resolver: zodResolver(operatingHoursSchema), defaultValues: operatingHours })

  useEffect(() => {
    form.reset(operatingHours)
  }, [operatingHours, form])

  const values = form.watch()

  const copyMonday = () => {
    const monday = values.monday
    DAYS.forEach(([key]) => {
      if (key === 'monday') return
      form.setValue(key, { ...monday }, { shouldDirty: true })
    })
  }

  const resetSchedule = () => form.reset(operatingHours)

  const submit = form.handleSubmit(
    (payload) => {
      setFormError(null)
      onSave(payload)
    },
    () => setFormError('Fix schedule errors before saving.'),
  )

  return (
    <Card title="Operating hours" description="Same-day schedules only. Closed days do not need times.">
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-3">
          {DAYS.map(([key, label]) => {
            const day = values[key]
            return (
              <div key={key} className="grid gap-3 rounded-lg border border-line px-4 py-3 sm:grid-cols-[8rem_1fr_1fr_1fr] sm:items-center">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`open-${key}`}
                    checked={Boolean(day.open)}
                    onChange={(event) =>
                      form.setValue(`${key}.open`, event.target.checked, { shouldDirty: true })
                    }
                  />
                  <label htmlFor={`open-${key}`} className="text-sm font-medium text-ink">
                    {label}
                  </label>
                </div>
                <Input label="Opens" type="time" disabled={!day.open} {...form.register(`${key}.opensAt`)} />
                <Input label="Closes" type="time" disabled={!day.open} {...form.register(`${key}.closesAt`)} />
                <p className="text-sm text-muted">
                  {day.open && day.opensAt && day.closesAt ? `${day.opensAt} – ${day.closesAt}` : 'Closed'}
                </p>
              </div>
            )
          })}
        </div>
        {formError ? <p className="text-sm text-danger">{formError}</p> : null}
        <div className="rounded-lg bg-canvas px-4 py-3 text-sm">
          <p className="font-medium text-ink">Weekly preview</p>
          <ul className="mt-2 space-y-1 text-muted">
            {DAYS.map(([key, label]) => {
              const day = values[key]
              return (
                <li key={key}>
                  {label}: {day.open ? `${day.opensAt} – ${day.closesAt}` : 'Closed'}
                </li>
              )
            })}
          </ul>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={copyMonday}>
            Copy Monday to all days
          </Button>
          <Button type="button" variant="ghost" onClick={resetSchedule}>
            Reset schedule
          </Button>
          <Button type="submit">Save hours</Button>
        </div>
      </form>
    </Card>
  )
}
