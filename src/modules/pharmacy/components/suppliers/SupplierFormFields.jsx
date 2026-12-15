import { Controller } from 'react-hook-form'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { Textarea } from '../../../../components/ui/Textarea'
import { SUPPLIER_CATEGORIES, SUPPLIER_PAYMENT_METHODS } from '../../utils/supplierConstants'

export function SupplierFormFields({ register, control, errors }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Supplier name" error={errors.name?.message} className="sm:col-span-2" {...register('name')} />
      <Input label="Contact person" error={errors.contactPerson?.message} {...register('contactPerson')} />
      <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
      <Input label="Alternate phone" error={errors.alternatePhone?.message} {...register('alternatePhone')} />
      <Select label="Category" options={SUPPLIER_CATEGORIES} error={errors.category?.message} {...register('category')} />
      <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Input label="GSTIN" error={errors.gstin?.message} {...register('gstin')} />
      <Input label="Drug licence number" error={errors.drugLicenseNumber?.message} {...register('drugLicenseNumber')} />
      <Input label="Drug licence expiry" type="date" error={errors.drugLicenseExpiry?.message} {...register('drugLicenseExpiry')} />
      <Input label="Address" className="sm:col-span-2" error={errors.addressLine?.message} {...register('addressLine')} />
      <Input label="City" error={errors.city?.message} {...register('city')} />
      <Input label="State" error={errors.state?.message} {...register('state')} />
      <Input label="Pincode" error={errors.pincode?.message} {...register('pincode')} />
      <Input label="Payment terms" placeholder="Net 30" error={errors.paymentTerms?.message} {...register('paymentTerms')} />
      <Input
        label="Credit days"
        type="number"
        min="0"
        max="365"
        error={errors.creditDays?.message}
        {...register('creditDays')}
      />
      <Input
        label="Opening balance (₹)"
        type="number"
        step="0.01"
        hint="Positive = amount you already owe this supplier"
        error={errors.openingBalance?.message}
        {...register('openingBalance')}
      />
      <Input
        label="Credit limit (₹)"
        type="number"
        min="0"
        step="0.01"
        error={errors.creditLimit?.message}
        {...register('creditLimit')}
      />
      {control ? (
        <fieldset className="sm:col-span-2 space-y-2">
          <legend className="text-sm font-medium text-ink">Preferred payment methods</legend>
          <div className="flex flex-wrap gap-3">
            {SUPPLIER_PAYMENT_METHODS.map((method) => (
              <Controller
                key={method.value}
                name="preferredPaymentMethods"
                control={control}
                render={({ field }) => {
                  const selected = field.value ?? []
                  const checked = selected.includes(method.value)
                  return (
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => {
                          if (event.target.checked) {
                            field.onChange([...selected, method.value])
                          } else {
                            field.onChange(selected.filter((value) => value !== method.value))
                          }
                        }}
                        className="rounded border-line"
                      />
                      {method.label}
                    </label>
                  )
                }}
              />
            ))}
          </div>
        </fieldset>
      ) : null}
      <Textarea
        label="Notes"
        className="sm:col-span-2"
        error={errors.notes?.message}
        {...register('notes')}
      />
    </div>
  )
}