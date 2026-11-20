import { useEffect, useMemo, useState } from 'react'
import { useMatches, useSearchParams } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Pagination } from '../../../components/ui/Pagination'
import { StatCard } from '../../../components/ui/StatCard'
import { RESERVATION_STATUS, RESERVATION_TAB_STATUSES } from '../../../constants/reservationStatus'
import { usePharmacyReservations } from '../context/PharmacyReservationsProvider'
import { RejectReservationModal } from '../components/reservations/RejectReservationModal'
import { ReservationDetailDrawer } from '../components/reservations/ReservationDetailDrawer'
import { ReservationFilters } from '../components/reservations/ReservationFilters'
import { ReservationListSkeleton } from '../components/reservations/ReservationListSkeleton'
import { ReservationMobileList } from '../components/reservations/ReservationMobileList'
import { ReservationStatusTabs } from '../components/reservations/ReservationStatusTabs'
import { ReservationTable } from '../components/reservations/ReservationTable'
import {
  filterReservations,
  paginateRows,
  sortReservations,
} from '../utils/reservationQueries'

const PAGE_SIZE = 8

export function PharmacyReservations() {
  const matches = useMatches()
  const route = [...matches].reverse().find((match) => match.handle?.title)
  const title = route?.handle?.title ?? 'Reservations'
  const description =
    route?.handle?.description ?? 'Incoming and in-progress medicine reservations.'

  const {
    loadState,
    reservations,
    ensureLoaded,
    retryLoad,
    acceptReservation,
    rejectReservation,
    markReady,
    markCollected,
  } = usePharmacyReservations()
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeStatus, setActiveStatus] = useState('PENDING')
  const [searchQuery, setSearchQuery] = useState('')
  const [requestDate, setRequestDate] = useState('')
  const [statusFilter, setStatusFilter] = useState('PENDING')
  const [page, setPage] = useState(1)

  const [detailReservation, setDetailReservation] = useState(null)
  const [acceptTarget, setAcceptTarget] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const reservationFromQuery = useMemo(() => {
    const reservationId = searchParams.get('reservation')
    if (!reservationId || loadState.status !== 'success') return null
    return reservations.find((row) => row.id === reservationId) ?? null
  }, [searchParams, reservations, loadState.status])

  const activeDetailReservation = detailReservation ?? reservationFromQuery

  const statusCounts = useMemo(() => {
    return reservations.reduce((counts, reservation) => {
      const key = reservation.status
      counts[key] = (counts[key] ?? 0) + 1
      return counts
    }, {})
  }, [reservations])

  const effectiveStatus = statusFilter || activeStatus

  const filtered = useMemo(() => {
    const rows = filterReservations(reservations, {
      status: effectiveStatus,
      searchQuery,
      requestDate,
    })
    return sortReservations(rows, effectiveStatus)
  }, [reservations, effectiveStatus, searchQuery, requestDate])

  const { rows: pageRows, page: safePage, pageCount } = paginateRows(filtered, page, PAGE_SIZE)

  const syncTab = (status) => {
    setActiveStatus(status)
    setStatusFilter(status)
    setPage(1)
  }

  const resetFilters = () => {
    setSearchQuery('')
    setRequestDate('')
    syncTab('PENDING')
  }

  const hasActiveFilters = Boolean(searchQuery || requestDate || statusFilter !== activeStatus)

  const emptyTitle = searchQuery || requestDate
    ? 'No matching reservations'
    : `No ${RESERVATION_STATUS[effectiveStatus]?.label?.toLowerCase() ?? 'matching'} reservations`

  const emptyDescription = searchQuery || requestDate
    ? 'Try a different reservation ID, customer name, or date.'
    : effectiveStatus === 'PENDING'
      ? 'New customer requests will appear here when they arrive.'
      : 'There are no reservations in this status right now.'

  const handleAcceptConfirm = async () => {
    if (!acceptTarget) return
    await acceptReservation(acceptTarget.id)
    setAcceptTarget(null)
  }

  const handleReject = async (reason) => {
    if (!rejectTarget) return
    await rejectReservation(rejectTarget.id, reason)
    setRejectTarget(null)
  }

  const handleReady = (reservation) => {
    markReady(reservation.id)
  }

  const handleCollected = (reservation) => {
    markCollected(reservation)
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {RESERVATION_TAB_STATUSES.map((status) => (
            <StatCard key={status} label={RESERVATION_STATUS[status].label} value="—" tone="neutral" />
          ))}
        </section>
        <ReservationListSkeleton />
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <div className="space-y-6">
        <PageHeader title={title} description={description} />
        <Card>
          <ErrorState
            title="Could not load reservations"
            description={loadState.error}
            onRetry={retryLoad}
          />
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {RESERVATION_TAB_STATUSES.map((status) => (
          <StatCard
            key={status}
            label={RESERVATION_STATUS[status].label}
            value={statusCounts[status] ?? 0}
            tone={RESERVATION_STATUS[status].tone === 'success' ? 'primary' : RESERVATION_STATUS[status].tone}
            hint={status === 'PENDING' ? 'Respond within 15 minutes' : undefined}
          />
        ))}
      </section>

      <Card padded={false}>
        <div className="space-y-4 px-4 pt-4 sm:px-5 sm:pt-5">
          <ReservationStatusTabs
            activeStatus={activeStatus}
            counts={statusCounts}
            onChange={syncTab}
          />
          <ReservationFilters
            searchQuery={searchQuery}
            onSearchQueryChange={(value) => {
              setSearchQuery(value)
              setPage(1)
            }}
            requestDate={requestDate}
            onRequestDateChange={(value) => {
              setRequestDate(value)
              setPage(1)
            }}
            statusFilter={statusFilter}
            onStatusFilterChange={(value) => {
              setStatusFilter(value)
              setActiveStatus(value)
              setPage(1)
            }}
            onReset={resetFilters}
          />
          {hasActiveFilters ? (
            <p className="text-sm text-muted">Filters are applied to the mock reservation dataset.</p>
          ) : null}
        </div>

        <div
          role="tabpanel"
          id={`reservation-panel-${activeStatus}`}
          aria-labelledby={`reservation-tab-${activeStatus}`}
          className="mt-2"
        >
          <ReservationTable
            rows={pageRows}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
            onView={setDetailReservation}
            onAccept={setAcceptTarget}
            onReject={setRejectTarget}
            onReady={handleReady}
            onCollected={handleCollected}
          />
          <ReservationMobileList
            rows={pageRows}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
            onView={setDetailReservation}
            onAccept={setAcceptTarget}
            onReject={setRejectTarget}
            onReady={handleReady}
            onCollected={handleCollected}
          />
          {filtered.length > 0 ? (
            <Pagination
              page={safePage}
              pageCount={pageCount}
              total={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          ) : null}
        </div>
      </Card>

      <ReservationDetailDrawer
        open={Boolean(activeDetailReservation)}
        reservation={activeDetailReservation}
        onClose={() => {
          setDetailReservation(null)
          if (searchParams.get('reservation')) {
            setSearchParams({}, { replace: true })
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(acceptTarget)}
        title="Accept reservation?"
        description={
          acceptTarget
            ? `${acceptTarget.code} will be sent for backend stock validation. This mock UI does not deduct stock or change the reservation record.`
            : undefined
        }
        confirmLabel="Accept (mock)"
        onConfirm={handleAcceptConfirm}
        onClose={() => setAcceptTarget(null)}
      />

      <RejectReservationModal
        open={Boolean(rejectTarget)}
        reservation={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onSubmit={handleReject}
      />
    </div>
  )
}
