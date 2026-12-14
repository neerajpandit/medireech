import { MapPin, RefreshCw } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'
import { useCustomerLocation } from '../hooks/useCustomerLocation'

export function LocationSelector({ compact = false }) {
  const { location, permission, error, requestDeviceLocation, hasCoordinates } = useCustomerLocation()

  const label = hasCoordinates
    ? location.label || `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`
    : 'Set location'

  return (
    <div className={compact ? 'w-full' : ''}>
      <Button
        type="button"
        variant="outline"
        size={compact ? 'md' : 'sm'}
        className={cn(
          compact ? 'w-full min-h-11 justify-start' : 'max-w-full min-h-10 justify-start truncate sm:max-w-[14rem]',
        )}
        leftIcon={<MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
        onClick={() => requestDeviceLocation()}
        aria-label={hasCoordinates ? `Location: ${label}. Tap to update` : 'Use my location'}
      >
        <span className="truncate">{label}</span>
      </Button>
      {permission === 'prompting' ? (
        <p className="mt-1 text-xs text-muted">Requesting location…</p>
      ) : null}
      {error ? (
        <p className="mt-1 text-xs text-danger" role="status">
          {error}{' '}
          <button
            type="button"
            className="inline-flex items-center gap-1 font-medium text-primary underline-offset-2 hover:underline"
            onClick={() => requestDeviceLocation()}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Retry
          </button>
        </p>
      ) : (
        <p className="sr-only" role="status">
          {hasCoordinates ? `Location set to ${label}` : 'Location not set'}
        </p>
      )}
    </div>
  )
}