import { Plus, Trash2 } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Select } from '../../../../components/ui/Select'
import { STRENGTH_UNITS } from '../../../../constants/medicines'

export function CompositionEditor({ fields, register, errors, onAdd, onRemove, disabled }) {
  return (
    <div className="space-y-3">
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-3 rounded-lg border border-border bg-canvas p-3 md:grid-cols-4">
          <Input
            label={index === 0 ? 'Ingredient name' : undefined}
            disabled={disabled}
            error={errors?.compositions?.[index]?.ingredientName?.message}
            {...register(`compositions.${index}.ingredientName`)}
          />
          <Input
            label={index === 0 ? 'Strength' : undefined}
            type="number"
            step="any"
            min="0"
            disabled={disabled}
            error={errors?.compositions?.[index]?.strength?.message}
            {...register(`compositions.${index}.strength`)}
          />
          <Select
            label={index === 0 ? 'Unit' : undefined}
            disabled={disabled}
            error={errors?.compositions?.[index]?.unit?.message}
            options={STRENGTH_UNITS.map((unit) => ({ value: unit, label: unit }))}
            {...register(`compositions.${index}.unit`)}
          />
          <div className={index === 0 ? 'flex items-end' : 'flex items-center'}>
            {fields.length > 1 && !disabled ? (
              <Button type="button" variant="ghost" size="sm" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => onRemove(index)}>
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      ))}
      {!disabled ? (
        <Button type="button" variant="outline" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={onAdd}>
          Add ingredient
        </Button>
      ) : null}
      {errors?.compositions?.message ? <p className="text-sm text-danger">{errors.compositions.message}</p> : null}
    </div>
  )
}
