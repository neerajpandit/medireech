import { Download } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useInventory } from '../context/InventoryProvider'
import { usePharmacyReservations } from '../context/PharmacyReservationsProvider'
import { ReportTabNav } from '../components/reports/ReportTabNav'
import { ReportsFilterBar } from '../components/reports/ReportsFilterBar'
import { ReportsInventoryTab } from '../components/reports/ReportsInventoryTab'
import { ReportsOverviewTab } from '../components/reports/ReportsOverviewTab'
import { ReportsReservationTab } from '../components/reports/ReportsReservationTab'
import {
  getMedicinePhysicalTotal,
  getMedicineReservedTotal,
} from '../utils/inventoryCalculations'
import { paginateInventoryRows } from '../utils/inventoryQueries'
import { paginateRows } from '../utils/reservationQueries'
import {
  aggregateBatchExpiryChart,
  aggregateLowStockMedicines,
  aggregateMedicineDemand,
  aggregateReservationTrend,
  aggregateResponseTimeTrend,
  aggregateStatusDistribution,
  aggregateStockDistribution,
  averageResponseTimeMinutes,
  buildExpiryReportRows,
  buildInventoryRows,
  comparePeriodCount,
  computeExpiryBuckets,
  computeInventoryHealthKpis,
  computeInventoryValuation,
  computeReservationRates,
  countByStatus,
  countCollectedReservations,
  countConfirmedReservations,
  extractStockAdjustments,
  filterReservationsByRange,
  filterReservationsForReports,
  formatRate,
  getPreviousPeriodRange,
  resolveDateRange,
} from '../utils/reportCalculations'
import {
  exportAdjustmentReport,
  exportExpiryReport,
  exportInventoryReport,
  exportReservationReport,
} from '../utils/reportExport'

const PAGE_SIZE = 8

export function PharmacyReports() {
  const {
    loadState: inventoryState,
    medicines,
    batches,
    ensureLoaded: loadInventory,
    retryLoad: retryInventory,
  } = useInventory()
  const {
    loadState: reservationState,
    reservations,
    ensureLoaded: loadReservations,
    retryLoad: retryReservations,
  } = usePharmacyReservations()

  const loadState = useMemo(() => {
    if (inventoryState.status === 'error') return inventoryState
    if (reservationState.status === 'error') return reservationState
    if (inventoryState.status === 'success' && reservationState.status === 'success') {
      return { status: 'success', error: null }
    }
    return { status: 'loading', error: null }
  }, [inventoryState, reservationState])

  const [activeTab, setActiveTab] = useState('overview')
  const [datePreset, setDatePreset] = useState('last30')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [reservationStatus, setReservationStatus] = useState('')
  const [medicineName, setMedicineName] = useState('')
  const [stockStatus, setStockStatus] = useState('')
  const [expiryRange, setExpiryRange] = useState('')
  const [reservationSearch, setReservationSearch] = useState('')
  const [inventorySearch, setInventorySearch] = useState('')
  const [reservationPage, setReservationPage] = useState(1)
  const [inventoryPage, setInventoryPage] = useState(1)
  const [expiryFilter, setExpiryFilter] = useState('30')

  useEffect(() => {
    loadInventory()
    loadReservations()
  }, [loadInventory, loadReservations])

  const dateRange = useMemo(
    () => resolveDateRange(datePreset, customStart, customEnd),
    [datePreset, customStart, customEnd],
  )

  const previousRange = useMemo(() => getPreviousPeriodRange(dateRange), [dateRange])

  const rangedReservations = useMemo(() => {
    if (!dateRange) return []
    let rows = filterReservationsByRange(reservations, dateRange)
    rows = filterReservationsForReports(rows, {
      status: reservationStatus,
      medicineName,
      searchQuery: activeTab === 'reservations' ? reservationSearch : '',
    })
    return rows
  }, [reservations, dateRange, reservationStatus, medicineName, reservationSearch, activeTab])

  const previousReservations = useMemo(() => {
    if (!previousRange) return []
    return filterReservationsByRange(reservations, previousRange)
  }, [reservations, previousRange])

  const medicineOptions = useMemo(() => {
    const names = new Set()
    for (const reservation of reservations) {
      for (const medicine of reservation.medicines) names.add(medicine.name)
    }
    return [...names].sort().map((name) => ({ value: name, label: name }))
  }, [reservations])

  const overviewKpis = useMemo(() => {
    const currentCounts = countByStatus(rangedReservations)
    const previousCounts = countByStatus(previousReservations)
    const rates = computeReservationRates(rangedReservations)
    return {
      total: rangedReservations.length,
      confirmed: countConfirmedReservations(rangedReservations),
      collected: countCollectedReservations(rangedReservations),
      rejected: currentCounts.REJECTED ?? 0,
      expired: currentCounts.EXPIRED ?? 0,
      pickupRateLabel: formatRate(rates.pickupCompletionRate),
      totalCompare: comparePeriodCount(rangedReservations.length, previousReservations.length),
      confirmedCompare: comparePeriodCount(
        countConfirmedReservations(rangedReservations),
        countConfirmedReservations(previousReservations),
      ),
      collectedCompare: comparePeriodCount(
        countCollectedReservations(rangedReservations),
        countCollectedReservations(previousReservations),
      ),
      rejectedCompare: comparePeriodCount(currentCounts.REJECTED ?? 0, previousCounts.REJECTED ?? 0),
      expiredCompare: comparePeriodCount(currentCounts.EXPIRED ?? 0, previousCounts.EXPIRED ?? 0),
    }
  }, [rangedReservations, previousReservations])

  const reservationMetrics = useMemo(() => {
    const rates = computeReservationRates(rangedReservations)
    return {
      total: rangedReservations.length,
      acceptanceLabel: formatRate(rates.acceptanceRate),
      rejectionLabel: formatRate(rates.rejectionRate),
      expirationLabel: formatRate(rates.expirationRate),
      pickupLabel: formatRate(rates.pickupCompletionRate),
      eligibleCount: rates.eligibleCount,
      confirmedCount: rates.confirmedCount,
      avgResponse: averageResponseTimeMinutes(rangedReservations),
    }
  }, [rangedReservations])

  const trend = useMemo(
    () => aggregateReservationTrend(rangedReservations, dateRange),
    [rangedReservations, dateRange],
  )
  const statusDistribution = useMemo(
    () => aggregateStatusDistribution(rangedReservations),
    [rangedReservations],
  )
  const medicineDemand = useMemo(
    () => aggregateMedicineDemand(rangedReservations),
    [rangedReservations],
  )
  const responseTrend = useMemo(
    () => aggregateResponseTimeTrend(rangedReservations, dateRange),
    [rangedReservations, dateRange],
  )

  const reservationTableFiltered = useMemo(
    () =>
      filterReservationsForReports(rangedReservations, {
        status: reservationStatus,
        medicineName,
        searchQuery: reservationSearch,
      }),
    [rangedReservations, reservationStatus, medicineName, reservationSearch],
  )

  const reservationPaginated = paginateRows(
    [...reservationTableFiltered].sort(
      (left, right) => new Date(right.requestedAt) - new Date(left.requestedAt),
    ),
    reservationPage,
    PAGE_SIZE,
  )

  const inventoryReportRows = useMemo(() => {
    const rows = buildInventoryRows(medicines, batches, {
      stockStatus,
      medicineQuery: inventorySearch,
      expiryRange: expiryRange === 'expired_batches' ? 'expired' : '',
    }).map((row) => ({
      ...row,
      physicalTotal: getMedicinePhysicalTotal(row.id, batches),
      reservedTotal: getMedicineReservedTotal(row.id, batches),
    }))
    return rows.sort((left, right) => left.name.localeCompare(right.name))
  }, [medicines, batches, stockStatus, inventorySearch, expiryRange])

  const inventoryPaginated = paginateInventoryRows(inventoryReportRows, inventoryPage, PAGE_SIZE)

  const healthKpis = useMemo(() => computeInventoryHealthKpis(medicines, batches), [medicines, batches])
  const expiryBuckets = useMemo(() => computeExpiryBuckets(batches), [batches])
  const valuation = useMemo(() => computeInventoryValuation(batches), [batches])
  const stockDistribution = useMemo(
    () => aggregateStockDistribution(medicines, batches).filter((row) => row.available > 0),
    [medicines, batches],
  )
  const expiryChart = useMemo(() => aggregateBatchExpiryChart(batches), [batches])
  const lowStockChart = useMemo(() => aggregateLowStockMedicines(medicines, batches), [medicines, batches])
  const expiryRows = useMemo(
    () => buildExpiryReportRows(medicines, batches, expiryFilter),
    [medicines, batches, expiryFilter],
  )
  const adjustmentRows = useMemo(() => extractStockAdjustments(batches, medicines), [batches, medicines])

  const resetFilters = () => {
    setDatePreset('last30')
    setCustomStart('')
    setCustomEnd('')
    setReservationStatus('')
    setMedicineName('')
    setStockStatus('')
    setExpiryRange('')
    setReservationSearch('')
    setInventorySearch('')
    setReservationPage(1)
    setInventoryPage(1)
  }

  const handleExport = (type) => {
    if (!dateRange && datePreset === 'custom') {
      toast.error('Select a valid custom date range before exporting.')
      return
    }

    let result = { ok: false, reason: 'empty' }
    if (type === 'reservations') {
      result = exportReservationReport(reservationTableFiltered)
    } else if (type === 'inventory') {
      result = exportInventoryReport(inventoryReportRows)
    } else if (type === 'expiry') {
      result = exportExpiryReport(expiryRows)
    } else if (type === 'adjustments') {
      if (!adjustmentRows.length) {
        toast.message('No adjustment history to export')
        return
      }
      result = exportAdjustmentReport(adjustmentRows)
    }

    if (result.ok) toast.success('CSV exported (mock data)')
    else toast.error('Nothing to export for the current filters.')
  }

  const handleExportMenu = () => {
    const choice = activeTab === 'inventory' ? 'inventory' : 'reservations'
    handleExport(choice)
  }

  if (loadState.status === 'loading') {
    return (
      <div className="space-y-6">
        <PageHeader title="Reports & Analytics" description="Track reservation performance, medicine demand and inventory health." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-card" />
          ))}
        </div>
      </div>
    )
  }

  if (loadState.status === 'error') {
    return (
      <div className="space-y-6">
        <PageHeader title="Reports & Analytics" description="Track reservation performance, medicine demand and inventory health." />
        <Card>
          <ErrorState
            title="Could not load reports"
            description={loadState.error}
            onRetry={() => {
              retryInventory()
              retryReservations()
            }}
          />
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Track reservation performance, medicine demand and inventory health."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" leftIcon={<Download className="h-4 w-4" />} onClick={handleExportMenu}>
              Export CSV
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                handleExport('expiry')
              }}
            >
              Export expiry
            </Button>
            {adjustmentRows.length ? (
              <Button variant="ghost" onClick={() => handleExport('adjustments')}>
                Export adjustments
              </Button>
            ) : null}
          </div>
        }
      />

      <Card padded={false}>
        <div className="space-y-4 px-4 pt-4 sm:px-5 sm:pt-5">
          <ReportTabNav activeTab={activeTab} onChange={setActiveTab} />
          <ReportsFilterBar
            datePreset={datePreset}
            onDatePresetChange={setDatePreset}
            customStart={customStart}
            customEnd={customEnd}
            onCustomStartChange={setCustomStart}
            onCustomEndChange={setCustomEnd}
            reservationStatus={reservationStatus}
            onReservationStatusChange={(value) => {
              setReservationStatus(value)
              setReservationPage(1)
            }}
            medicineName={medicineName}
            onMedicineNameChange={setMedicineName}
            medicineOptions={medicineOptions}
            stockStatus={stockStatus}
            onStockStatusChange={setStockStatus}
            expiryRange={expiryRange}
            onExpiryRangeChange={setExpiryRange}
            onReset={resetFilters}
            showReservationFilters={activeTab !== 'inventory'}
            showInventoryFilters={activeTab !== 'reservations'}
          />
          {datePreset === 'custom' && !dateRange ? (
            <p className="text-sm text-danger">Select both start and end dates for a custom range.</p>
          ) : null}
        </div>

        <div className="border-t border-line p-4 sm:p-5">
          {activeTab === 'overview' ? (
            <ReportsOverviewTab
              kpis={overviewKpis}
              trend={trend}
              statusDistribution={statusDistribution}
              medicineDemand={medicineDemand}
              responseTimeAvg={reservationMetrics.avgResponse}
            />
          ) : null}
          {activeTab === 'reservations' ? (
            <ReportsReservationTab
              metrics={reservationMetrics}
              trend={trend}
              statusDistribution={statusDistribution}
              medicineDemand={medicineDemand}
              responseTrend={responseTrend}
              tableRows={reservationPaginated.rows}
              tablePage={reservationPaginated.page}
              tablePageCount={reservationPaginated.pageCount}
              tableTotal={reservationTableFiltered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setReservationPage}
              searchQuery={reservationSearch}
              onSearchQueryChange={(value) => {
                setReservationSearch(value)
                setReservationPage(1)
              }}
              emptyTitle={dateRange ? 'No reservations in this period' : 'Select a valid date range'}
              emptyDescription="Adjust filters or choose another date preset."
            />
          ) : null}
          {activeTab === 'inventory' ? (
            <ReportsInventoryTab
              healthKpis={healthKpis}
              expiryBuckets={expiryBuckets}
              valuation={valuation}
              stockDistribution={stockDistribution}
              expiryChart={expiryChart}
              medicineDemand={medicineDemand}
              lowStockChart={lowStockChart}
              inventoryRows={inventoryPaginated.rows}
              inventoryPage={inventoryPaginated.page}
              inventoryPageCount={inventoryPaginated.pageCount}
              inventoryTotal={inventoryReportRows.length}
              pageSize={PAGE_SIZE}
              onInventoryPageChange={setInventoryPage}
              inventorySearch={inventorySearch}
              onInventorySearchChange={(value) => {
                setInventorySearch(value)
                setInventoryPage(1)
              }}
              expiryRows={expiryRows}
              expiryFilter={expiryFilter}
              onExpiryFilterChange={setExpiryFilter}
              adjustmentRows={adjustmentRows}
              emptyInventoryTitle="No medicines match filters"
              emptyInventoryDescription="Clear filters or update inventory data."
            />
          ) : null}
        </div>
      </Card>
    </div>
  )
}
