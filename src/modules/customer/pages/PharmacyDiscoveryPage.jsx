import { ListChecks, MapPinned, Stethoscope } from 'lucide-react'
import { CustomerPageShell } from '../components/CustomerPageShell'
import { CustomerSegmentedControl } from '../components/CustomerSegmentedControl'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Skeleton } from '../../../components/ui/Skeleton'
import { LocationSelector } from '../components/LocationSelector'
import { PageMeta } from '../components/PageMeta'
import { MedicineAlternatives } from '../components/MedicineAlternatives'
import { MedicineListChips } from '../components/cart/MedicineListChips'
import { PrescriptionUploadPanel } from '../components/pharmacies/PrescriptionUploadPanel'
import { PharmacyDiscoveryFilters } from '../components/pharmacies/PharmacyDiscoveryFilters'
import { NearbyPharmacyCard, PharmacyDiscoveryCard } from '../components/pharmacies/PharmacyDiscoveryCard'
import { sortAggregatedPharmacies } from '../utils/sortAggregatedPharmacies'
import { useCustomerCart } from '../hooks/useCustomerCart'
import { useCustomerLocation } from '../hooks/useCustomerLocation'
import { usePrescriptionDraft } from '../hooks/usePrescriptionDraft'
import { customerApi } from '../services/customerApi'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import { aggregatePharmacyAvailability } from '../utils/aggregatePharmacyAvailability'

export function PharmacyDiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const mode = searchParams.get('mode') === 'prescription' ? 'prescription' : 'medicines'
  const singleMedicineId = searchParams.get('medicineId') || ''

  const { items: cartItems } = useCustomerCart()
  const { hasCoordinates, location, requestDeviceLocation } = useCustomerLocation()
  const { hasDraft } = usePrescriptionDraft()

  const [radiusKm, setRadiusKm] = useState(10)
  const [sortBy, setSortBy] = useState('recommended')
  const [loadState, setLoadState] = useState({ status: 'idle', data: null, error: null })
  const [refreshKey, setRefreshKey] = useState(0)
  const [singleMedicineLabel, setSingleMedicineLabel] = useState('')
  const requestSeq = useRef(0)

  useEffect(() => {
    if (!singleMedicineId) {
      setSingleMedicineLabel('')
      return undefined
    }
    let cancelled = false
    customerApi
      .getMedicine(singleMedicineId)
      .then((data) => {
        if (!cancelled) setSingleMedicineLabel(data?.medicine?.name || 'Selected medicine')
      })
      .catch(() => {
        if (!cancelled) setSingleMedicineLabel('Selected medicine')
      })
    return () => {
      cancelled = true
    }
  }, [singleMedicineId])

  const effectiveCart = useMemo(() => {
    if (singleMedicineId) {
      return [
        {
          medicineId: singleMedicineId,
          name: singleMedicineLabel || 'Selected medicine',
          quantity: 1,
        },
      ]
    }
    return cartItems
  }, [cartItems, singleMedicineId, singleMedicineLabel])

  const setMode = (next) => {
    const params = new URLSearchParams(searchParams)
    params.set('mode', next)
    setSearchParams(params, { replace: true })
  }

  useEffect(() => {
    if (mode === 'prescription') {
      setLoadState({ status: 'idle', data: null, error: null })
      return undefined
    }

    if (!hasCoordinates || effectiveCart.length === 0) {
      setLoadState({ status: 'idle', data: null, error: null })
      return undefined
    }

    const seq = ++requestSeq.current
    setLoadState({ status: 'loading', data: null, error: null })

    const apiSortBy = sortBy === 'discount' ? 'recommended' : sortBy

    Promise.all(
      effectiveCart.map((item) =>
        customerApi
          .getMedicineAvailability(item.medicineId, {
            latitude: location.latitude,
            longitude: location.longitude,
            radiusKm,
            limit: 50,
            sortBy: apiSortBy,
            availableOnly: true,
          })
          .then((payload) => ({
            medicineId: item.medicineId,
            medicineName: item.name,
            pharmacies: payload.data?.pharmacies || [],
          })),
      ),
    )
      .then((perMedicine) => {
        if (seq !== requestSeq.current) return
        const aggregated =
          effectiveCart.length > 1
            ? aggregatePharmacyAvailability(perMedicine)
            : (perMedicine[0]?.pharmacies || []).map((row) => ({
                ...row,
                lines: [
                  {
                    medicineId: perMedicine[0].medicineId,
                    medicineName: perMedicine[0].medicineName,
                    availableQuantity: row.availableQuantity,
                    lowestUnitPrice: row.lowestUnitPrice,
                    mrp: row.mrp,
                    discountPercentage: row.discountPercentage,
                    lowestUnitPriceNote: row.lowestUnitPriceNote,
                    isAvailable: row.isAvailable,
                  },
                ],
                matchedCount: 1,
                cartSize: 1,
                fullMatch: true,
                coverageLabel: '1 of 1 medicines',
                coveragePercent: 100,
                bestDiscountPercentage: row.discountPercentage,
              }))
        setLoadState({ status: 'success', data: { aggregated, perMedicine }, error: null })
      })
      .catch((error) => {
        if (seq !== requestSeq.current) return
        setLoadState({
          status: 'error',
          data: null,
          error: error.status === 429 ? 'Too many requests. Please wait and retry.' : error.message,
        })
      })
  }, [mode, hasCoordinates, location, effectiveCart, radiusKm, sortBy, refreshKey])

  const pharmacyResults = useMemo(() => {
    if (loadState.status !== 'success' || !loadState.data?.aggregated) return []
    return sortAggregatedPharmacies(loadState.data.aggregated, sortBy)
  }, [loadState, sortBy])

  const runNearbyPharmacies = () => {
    if (!hasCoordinates) return
    const seq = ++requestSeq.current
    setLoadState({ status: 'loading', data: null, error: null })
    customerApi
      .nearbyPharmacies({
        latitude: location.latitude,
        longitude: location.longitude,
        radiusKm,
        limit: 30,
        sortBy: 'distance',
      })
      .then((payload) => {
        if (seq !== requestSeq.current) return
        setLoadState({
          status: 'success',
          data: { nearbyOnly: payload.data?.pharmacies || [] },
          error: null,
        })
      })
      .catch((error) => {
        if (seq !== requestSeq.current) return
        setLoadState({ status: 'error', data: null, error: error.message })
      })
  }

  return (
    <>
      <PageMeta title="Find pharmacies" description="Discover pharmacies near you with stock for your medicine list." />
      <CustomerPageShell width="wide">
        <header className="max-w-2xl">
          <h1 className="text-2xl font-semibold text-ink md:text-3xl">Compare nearby pharmacies</h1>
          <p className="mt-2 text-muted">
            See who has your medicines in stock, how far they are, and the discount each pharmacy publishes — then get
            directions to visit.
          </p>
        </header>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <CustomerSegmentedControl
            ariaLabel="Search mode"
            value={mode}
            onChange={setMode}
            options={[
              {
                value: 'medicines',
                label: `List (${cartItems.length || (singleMedicineId ? 1 : 0)})`,
                icon: ListChecks,
              },
              { value: 'prescription', label: 'Prescription', icon: Stethoscope },
            ]}
          />
          <Button to={customerRoutePaths.cart} variant="ghost" className="min-h-11 w-full sm:w-auto">
            Edit medicine list
          </Button>
        </div>

        {mode === 'medicines' ? (
          <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,17rem)_1fr] lg:gap-8 xl:grid-cols-[minmax(0,20rem)_1fr]">
            <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <MedicineListChips />
              <LocationSelector compact={false} />
              <PharmacyDiscoveryFilters
                radiusKm={radiusKm}
                sortBy={sortBy}
                onRadiusChange={setRadiusKm}
                onSortChange={setSortBy}
                showSort
              />
            </aside>
            <div className="mt-6 min-w-0 lg:mt-0">
              <PharmacyResultsPanel
                mode={mode}
                hasCoordinates={hasCoordinates}
                requestDeviceLocation={requestDeviceLocation}
                effectiveCart={effectiveCart}
                loadState={loadState}
                pharmacyResults={pharmacyResults}
                setRefreshKey={setRefreshKey}
                cartSize={effectiveCart.length}
                location={location}
                radiusKm={radiusKm}
              />
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <LocationSelector compact={false} />
            <PharmacyDiscoveryFilters
              radiusKm={radiusKm}
              sortBy={sortBy}
              onRadiusChange={setRadiusKm}
              onSortChange={setSortBy}
              showSort={false}
            />
          </div>
        )}

        {mode === 'prescription' ? (
          <div className="mt-6 space-y-4">
            {!hasCoordinates ? (
              <Card title="Location needed">
                <p className="text-sm text-muted">
                  Nearby pharmacy APIs require latitude and longitude. Allow location access to continue.
                </p>
                <Button type="button" className="mt-3 min-h-11 w-full sm:w-auto" onClick={() => requestDeviceLocation()}>
                  Use my location
                </Button>
              </Card>
            ) : null}
            <PrescriptionUploadPanel onContinue={runNearbyPharmacies} />
            {hasDraft ? (
              <p className="text-sm text-muted">
                After you pick a pharmacy, sign in with OTP in the{' '}
                <Link to={customerRoutePaths.getApp} className="text-primary hover:underline">
                  customer app
                </Link>{' '}
                to attach this prescription to a reservation. Server-side prescription upload is not exposed on the
                public web API yet.
              </p>
            ) : null}
            {loadState.status === 'success' && loadState.data?.nearbyOnly ? (
              <section className="mt-4" aria-label="Nearby pharmacies">
                <h2 className="text-lg font-semibold text-ink">Nearby pharmacies</h2>
                <p className="mt-1 text-sm text-muted">
                  General nearby results while your prescription is stored locally. Confirm medicines with the pharmacy in
                  the app.
                </p>
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                  {loadState.data.nearbyOnly.map((pharmacy) => (
                    <li key={pharmacy.pharmacyId}>
                      <NearbyPharmacyCard pharmacy={pharmacy} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : null}
      </CustomerPageShell>
    </>
  )
}

function PharmacyResultsPanel({
  hasCoordinates,
  requestDeviceLocation,
  effectiveCart,
  loadState,
  pharmacyResults,
  setRefreshKey,
  cartSize,
  location,
  radiusKm,
}) {
  if (!hasCoordinates) {
    return (
      <Card title="Location needed">
        <p className="text-sm text-muted">
          Nearby pharmacy APIs require latitude and longitude. Allow location access to compare pharmacies.
        </p>
        <Button type="button" className="mt-3 min-h-11 w-full sm:w-auto" onClick={() => requestDeviceLocation()}>
          Use my location
        </Button>
      </Card>
    )
  }

  if (effectiveCart.length === 0) {
    return (
      <EmptyState
        icon={MapPinned}
        title="Add medicines to your list"
        description="Search medicines, add them as chips in the panel, then we will rank pharmacies by stock, distance, and discount."
        action={
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button to={customerRoutePaths.medicines}>Search medicines</Button>
            <Button to={customerRoutePaths.cart} variant="outline">
              Open medicine list
            </Button>
          </div>
        }
      />
    )
  }

  if (loadState.status === 'loading') {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-36 w-full rounded-2xl" />
        ))}
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <ErrorState
        title="Could not load pharmacies"
        description={loadState.error}
        onRetry={() => setRefreshKey((key) => key + 1)}
      />
    )
  }

  if (loadState.status !== 'success') {
    return null
  }

  const multi = cartSize > 1

  return (
    <section aria-label="Pharmacy comparison results">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-semibold text-ink">
          {multi ? 'Pharmacies ranked for your list' : 'Pharmacies with this medicine'}
        </h2>
        <p className="text-sm text-muted">
          {pharmacyResults.length} result{pharmacyResults.length === 1 ? '' : 's'}
        </p>
      </div>
      <p className="mt-1 text-sm text-muted">
        Sorted by your chosen criteria. Discounts are set per pharmacy on their inventory — confirm details in store or in
        the app.
      </p>
      {pharmacyResults.length === 0 ? (
        <p className="mt-4 rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-muted">
          No pharmacies in range reported stock. Try a larger radius or adjust your medicine list.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 xl:grid-cols-2">
          {pharmacyResults.map((pharmacy) => (
            <li key={pharmacy.pharmacyId}>
              <PharmacyDiscoveryCard pharmacy={pharmacy} variant={multi ? 'aggregated' : 'medicine'} cartSize={cartSize} />
            </li>
          ))}
        </ul>
      )}
      {(loadState.data?.perMedicine || [])
        .filter((item) => !item.pharmacies.some((row) => row.isAvailable === true && Number(row.availableQuantity) > 0))
        .map((item) => (
          <div key={item.medicineId} className="mt-6 rounded-xl border border-line p-4">
            <p className="font-medium text-ink">{item.medicineName}: no stock reported in this radius.</p>
            <MedicineAlternatives medicineId={item.medicineId} location={location} radiusKm={radiusKm} />
          </div>
        ))}
    </section>
  )
}