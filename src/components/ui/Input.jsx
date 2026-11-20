import { forwardRef, useId } from 'react'
import { cn } from '../../utils/cn'
import { fieldClassName } from './fieldStyles'

export const Input = forwardRef(function Input(
  { label, hint, error, id, className, required, ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink">
          {label}
          {required ? <span className="text-danger"> *</span> : null}
        </label>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        className={cn(fieldClassName(Boolean(error)), className)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        required={required}
        {...props}
      />
      {error ? (
        <p id={messageId} className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
})
