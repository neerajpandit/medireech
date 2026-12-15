import { CheckCircle2, MapPin, Navigation, Phone, XCircle } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../../../components/ui/Badge'
import { Button } from '../../../../components/ui/Button'
import { cn } from '../../../../utils/cn'
import { customerRoutePaths } from '../../routes/customerRoutePaths'
import {
  buildGoogleMapsDirectionsUrl,
  formatDiscountPercent,
  formatDistanceKm,
  formatPharmacyAddress,
} from '../../utils/pharmacyMaps'

function CoverageMeter({ matched, total }) {
  if (!total) return null
  const percent = Math.round((matched / total) * 100)
  return (
    <div className="mt-1.5">
      <div className="h-1.5 overflow-hidden rounded-full bg-neutral-soft" role="presentation">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
      </div>
      <p className="sr-only">{percent}% of your medicines available here</p>
    </div>
  )
}

function MetricTile({ label, value, hint, highlight }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-canvas px-3 py-2.5',
        highlight && 'border-primary/25 bg-mint',
      )}
    >
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-0.5 text-base font-semibold text-ink">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}

function MedicineLineRow({ line }) {
  const available = line.isAvailable !== false && (line.availableQuantity ?? 0) > 0
  const discount = formatDiscountPercent(line.discountPercentage)

  return (
    <li className="flex gap-2 border-b border-line/80 py-2.5 last:border-0">
      {available ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      ) : (
        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink">{line.medicineName}</p>
        <p className="mt-0.5 text-sm text-muted">
          {available ? `In stock · Qty ${line.availableQuantity}` : 'Not reported in range'}
        </p>
        {available ? (
          discount ? (
            <p className="mt-0.5 text-sm font-medium text-primary">{discount}</p>
          ) : (
            <p className="mt-0.5 text-xs text-muted">No pharmacy discount listed</p>
          )
        ) : null}
      </div>
    </li>
  )
}

export function PharmacyDiscoveryCard({ pharmacy, variant = 'medicine', cartSize = 1 }) {
  const detailsId = useId()
  const addressLine = formatPharmacyAddress(pharmacy.address)
  const distance = formatDistanceKm(pharmacy.distanceKm)
  const directionsUrl = buildGoogleMapsDirectionsUrl({
    address: pharmacy.address,
    latitude: pharmacy.location?.latitude,
    longitude: pharmacy.location?.longitude,
  })

  const isAggregated = variant === 'aggregated'
  const discountValue = pharmacy.bestDiscountPercentage ?? pharmacy.discountPercentage
  const discountLabel = formatDiscountPercent(discountValue)
  const discountHint = discountLabel
    ? 'Set by this pharmacy on inventory'
    : 'This pharmacy has not published a discount for these items'

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 shadow-card md:p-5">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug text-ink">{pharmacy.pharmacyName}</h3>
          {distance ? <p className="mt-0.5 text-sm text-muted">{distance} from you</p> : null}
        </div>
        {isAggregated ? (
          <Badge tone={pharmacy.fullMatch ? 'success' : 'pending'}>{pharmacy.coverageLabel}</Badge>
        ) : pharmacy.isAvailable ? (
          <Badge tone="success">In stock</Badge>
        ) : null}
      </header>

      {isAggregated ? <CoverageMeter matched={pharmacy.matchedCount} total={pharmacy.cartSize || cartSize} /> : null}

      <div
        className={cn(
          'mt-4 grid gap-2',
          isAggregated ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2',
        )}
      >
        {isAggregated ? (
          <MetricTile
            label="Your list"
            value={`${pharmacy.matchedCount}/${pharmacy.cartSize || cartSize}`}
            hint={pharmacy.fullMatch ? 'All medicines' : 'Partial match'}
            highlight={pharmacy.fullMatch}
          />
        ) : null}
        <MetricTile label="Distance" value={distance || '—'} />
        <MetricTile
          label="Discount"
          value={discountLabel || '—'}
          hint={discountHint}
          highlight={Boolean(discountLabel)}
        />
      </div>

      {addressLine ? (
        <p className="mt-4 flex gap-2 text-sm leading-relaxed text-muted">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          {addressLine}
        </p>
      ) : null}

      {(isAggregated && pharmacy.lines?.length) || (!isAggregated && pharmacy.availableQuantity != null) ? (
        <details className="mt-4 rounded-xl border border-line bg-canvas open:bg-surface">
          <summary className="cursor-pointer list-none px-3 py-3 text-sm font-medium text-ink marker:content-none [&::-webkit-details-marker]:hidden">
            <span className="flex items-center justify-between gap-2">
              Medicine availability
              <span className="text-xs font-normal text-muted">Tap to expand</span>
            </span>
          </summary>
          <div id={detailsId} className="border-t border-line px-3 pb-3">
            {isAggregated ? (
              <ul className="mt-1">
                {pharmacy.lines.map((line) => (
                  <MedicineLineRow key={line.medicineId} line={line} />
                ))}
              </ul>
            ) : (
              <div className="pt-3 text-sm text-muted">
                <p>
                  Available quantity:{' '}
                  <span className="font-semibold text-ink">{pharmacy.availableQuantity}</span>
                </p>
                {discountLabel ? (
                  <p className="mt-2 font-medium text-primary">{discountLabel}</p>
                ) : (
                  <p className="mt-2 text-muted">No pharmacy discount listed for this medicine.</p>
                )}
              </div>
            )}
          </div>
        </details>
      ) : null}

      {pharmacy.phone ? (
        <p className="mt-3 flex gap-2 text-sm text-muted">
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <a href={`tel:${pharmacy.phone}`} className="font-medium text-primary hover:underline">
            {pharmacy.phone}
          </a>
        </p>
      ) : null}

      <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row sm:flex-wrap">
        {directionsUrl ? (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas',
              'sm:flex-initial',
            )}
          >
            <Navigation className="h-4 w-4 text-primary" aria-hidden="true" />
            Directions
          </a>
        ) : null}
        <Button
          to={customerRoutePaths.pharmacyDetail(pharmacy.pharmacyId)}
          variant="outline"
          size="md"
          className="min-h-11 w-full sm:w-auto sm:flex-1"
        >
          Pharmacy details
        </Button>
      </div>
    </article>
  )
}

export function NearbyPharmacyCard({ pharmacy }) {
  const addressLine = formatPharmacyAddress(pharmacy.address)
  const directionsUrl = buildGoogleMapsDirectionsUrl({
    address: pharmacy.address,
    latitude: pharmacy.location?.latitude,
    longitude: pharmacy.location?.longitude,
  })

  return (
    <article className="rounded-2xl border border-line bg-surface p-4 shadow-card md:p-5">
      <h3 className="text-lg font-semibold text-ink">{pharmacy.pharmacyName}</h3>
      {pharmacy.distanceKm != null ? (
        <p className="text-sm text-muted">{formatDistanceKm(pharmacy.distanceKm)} away</p>
      ) : null}
      <p className="mt-2 text-sm text-muted">{addressLine}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {directionsUrl ? (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line px-4 text-sm font-medium text-primary hover:bg-canvas"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            Directions
          </a>
        ) : null}
        <Link
          to={customerRoutePaths.pharmacyDetail(pharmacy.pharmacyId)}
          className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-primary hover:underline"
        >
          View profile
        </Link>
      </div>
    </article>
  )
}