import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { Input } from '../../../../components/ui/Input'
import { addressSchema } from '../../utils/settingsSchemas'
import { MapPlaceholder } from './MapPlaceholder'

export function AddressSection({ address, onSave }) {
  const [savedSnapshot, setSavedSnapshot] = useState(JSON.stringify(address))
  const form = useForm({ resolver: zodResolver(addressSchema), defaultValues: address })

  const values = form.watch()
  const dirty = form.formState.isDirty || JSON.stringify(values) !== savedSnapshot

  const submit = form.handleSubmit((payload) => {
    onSave(payload)
    setSavedSnapshot(JSON.stringify(payload))
    form.reset(payload)
  })

  return (
    <Card title="Address & location" description="Customer-facing location for Greenleaf Pharmacy.">
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Shop number / building" error={form.formState.errors.shopNumber?.message} {...form.register('shopNumber')} />
          <Input label="Street / locality" error={form.formState.errors.street?.message} {...form.register('street')} />
          <Input label="Area" error={form.formState.errors.area?.message} {...form.register('area')} />
          <Input label="City" error={form.formState.errors.city?.message} {...form.register('city')} />
          <Input label="State" error={form.formState.errors.state?.message} {...form.register('state')} />
          <Input label="PIN code" error={form.formState.errors.pinCode?.message} {...form.register('pinCode')} />
          <Input label="Latitude" {...form.register('latitude')} />
          <Input label="Longitude" {...form.register('longitude')} />
        </div>
        <MapPlaceholder latitude={values.latitude} longitude={values.longitude} />
        <div className="rounded-lg bg-canvas px-4 py-3 text-sm text-ink">
          <p className="font-medium">Address preview</p>
          <p className="mt-1 text-muted">
            {values.shopNumber}, {values.street}, {values.area}, {values.city}, {values.state} — {values.pinCode}
          </p>
        </div>
        {dirty ? <p className="text-sm text-pending">Unsaved address changes.</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save address</Button>
          <Button type="button" variant="outline" onClick={() => form.reset(address)} disabled={!dirty}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
