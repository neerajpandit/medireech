import { Input } from '../../../../components/ui/Input'

export function BatchFormFields({ register, errors, mode = 'create' }) {
  const isCreate = mode === 'create'

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Batch number" error={errors.batchNumber?.message} {...register('batchNumber')} />
      <Input
        label="Manufacturer (optional)"
        hint="Defaults to catalogue manufacturer when empty."
        error={errors.manufacturer?.message}
        {...register('manufacturer')}
      />
      <Input
        label="Manufacturing date"
        type="date"
        error={errors.manufacturingDate?.message}
        {...register('manufacturingDate')}
      />
      <Input label="Expiry date" type="date" error={errors.expiryDate?.message} {...register('expiryDate')} />
      {isCreate ? (
        <>
          <Input
            label="Received date"
            type="date"
            error={errors.receivedDate?.message}
            {...register('receivedDate')}
          />
          <Input
            label="Initial received quantity"
            type="number"
            min="1"
            step="1"
            error={errors.receivedQuantity?.message}
            {...register('receivedQuantity')}
          />
        </>
      ) : null}
      <Input
        label="Purchase price (₹)"
        type="number"
        min="0"
        step="0.01"
        error={errors.purchasePrice?.message}
        {...register('purchasePrice')}
      />
      <Input
        label="MRP (₹)"
        type="number"
        min="0"
        step="0.01"
        error={errors.mrp?.message}
        {...register('mrp')}
      />
      <Input
        label="Selling price (₹)"
        type="number"
        min="0"
        step="0.01"
        error={errors.sellingPrice?.message}
        {...register('sellingPrice')}
      />
      {isCreate ? (
        <Input
          label="Tax rate % (optional)"
          type="number"
          min="0"
          max="100"
          step="0.01"
          error={errors.taxRate?.message}
          {...register('taxRate')}
        />
      ) : null}
    </div>
  )
}
