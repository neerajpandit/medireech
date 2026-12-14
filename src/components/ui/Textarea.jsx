import { forwardRef, useId } from 'react'
import { cn } from '../../utils/cn'
import { fieldClassName } from './fieldStyles'

export const Textarea = forwardRef(function Textarea(
  { label, hint, error, id, className, rows = 3, required, ...props },
  ref,
) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const messageId = `${textareaId}-message`

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={textareaId} className="block text-sm font-medium text-ink">
          {label}
          {required ? <span className="text-danger"> *</span> : null}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        className={cn(fieldClassName(Boolean(error)), 'min-h-[5rem] resize-y', className)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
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
