import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'
import { LoadingSpinner } from './LoadingSpinner'

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'bg-secondary text-ink hover:brightness-95',
  outline: 'border border-line bg-surface text-ink hover:bg-canvas',
  ghost: 'text-ink hover:bg-canvas',
  danger: 'bg-danger text-white hover:brightness-95',
}

const sizes = {
<<<<<<< HEAD
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-base',
=======
  sm: 'min-h-9 h-auto px-3 py-2 text-sm',
  md: 'min-h-10 h-auto px-4 py-2 text-sm',
  lg: 'min-h-11 h-auto px-5 py-2 text-base',
>>>>>>> origin/feature/frontend-integration
}

export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    leftIcon = null,
    className,
    children,
    to,
    type = 'button',
    disabled = false,
    onClick,
    ...props
  },
  ref,
) {
  const classes = cn(
<<<<<<< HEAD
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60',
=======
    'inline-flex max-w-full min-w-0 flex-wrap items-center justify-center gap-2 whitespace-normal text-center leading-snug rounded-lg font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-surface [&>svg]:shrink-0 disabled:cursor-not-allowed disabled:opacity-60',
>>>>>>> origin/feature/frontend-integration
    variants[variant],
    sizes[size],
    className,
  )

  const content = (
    <>
      {loading ? <LoadingSpinner size="sm" label="Please wait" /> : leftIcon}
      {children}
    </>
  )

  if (to) {
    return (
      <Link
        ref={ref}
        to={to}
        className={classes}
        aria-busy={loading || undefined}
        aria-disabled={disabled || loading || undefined}
        onClick={(event) => {
          if (disabled || loading) {
            event.preventDefault()
            return
          }
          onClick?.(event)
        }}
        {...props}
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      {...props}
    >
      {content}
    </button>
  )
})
