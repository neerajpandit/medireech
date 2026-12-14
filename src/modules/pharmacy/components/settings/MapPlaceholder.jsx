import { MapPin } from 'lucide-react'

export function MapPlaceholder({ latitude, longitude }) {
  return (
    <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed border-line bg-canvas px-4 text-center">
      <MapPin className="h-8 w-8 text-primary" aria-hidden="true" />
      <p className="mt-2 text-sm font-medium text-ink">Map preview placeholder</p>
      <p className="mt-1 text-xs text-muted">
        No map API is configured. Use manual coordinates below.
      </p>
      {latitude && longitude ? (
        <p className="mt-2 text-xs text-ink">
          {latitude}, {longitude}
        </p>
      ) : null}
    </div>
  )
}
