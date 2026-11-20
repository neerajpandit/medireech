import { Card } from '../../../../components/ui/Card'
import { ChartEmptyState } from '../../../../components/ui/ChartEmptyState'
import { DataTable } from '../../../../components/ui/DataTable'
import { EmptyState } from '../../../../components/ui/EmptyState'
import { Pagination } from '../../../../components/ui/Pagination'
import { SimpleBarChart } from '../../../../components/ui/SimpleBarChart'
import { SimpleHorizontalBarChart } from '../../../../components/ui/SimpleHorizontalBarChart'
import { StatCard } from '../../../../components/ui/StatCard'
import { StockStatusBadge } from '../inventory/StockStatusBadge'
import { SearchInput } from '../../../../components/ui/SearchInput'
import { formatCurrency, formatDate, formatNumber } from '../../../../utils/format'
import { cn } from '../../../../utils/cn'

export function ReportsInventoryTab({
  healthKpis,
  expiryBuckets,
  valuation,
  stockDistribution,
  expiryChart,
  medicineDemand,
  lowStockChart,
  inventoryRows,
  inventoryPage,
  inventoryPageCount,
  inventoryTotal,
  pageSize,
  onInventoryPageChange,
  inventorySearch,
  onInventorySearchChange,
  expiryRows,
  expiryFilter,
  onExpiryFilterChange,
  adjustmentRows,
  emptyInventoryTitle,
  emptyInventoryDescription,
}) {
  const inventoryColumns = [
    {
      key: 'medicine',
      header: 'Medicine',
      render: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-sm text-muted">{row.brand}</p>
        </div>
      ),
    },
    { key: 'brand', header: 'Brand', render: (row) => row.brand },
    { key: 'batchCount', header: 'Batches', render: (row) => row.batchCount },
    { key: 'physicalTotal', header: 'Physical qty', render: (row) => formatNumber(row.physicalTotal) },
    { key: 'reservedTotal', header: 'Reserved qty', render: (row) => formatNumber(row.reservedTotal) },
    { key: 'availableStock', header: 'Available qty', render: (row) => formatNumber(row.availableStock) },
    {
      key: 'nearestExpiry',
      header: 'Nearest expiry',
      render: (row) => (row.nearestExpiry ? formatDate(row.nearestExpiry) : '—'),
    },
    { key: 'stockStatus', header: 'Stock status', render: (row) => <StockStatusBadge status={row.stockStatus} /> },
  ]

  const expiryColumns = [
    { key: 'medicineName', header: 'Medicine', render: (row) => row.medicineName },
    { key: 'batchNumber', header: 'Batch number', render: (row) => row.batchNumber },
    { key: 'expiryDate', header: 'Expiry date', render: (row) => formatDate(row.expiryDate) },
    { key: 'daysUntilExpiry', header: 'Days until expiry', render: (row) => row.daysUntilExpiry },
    { key: 'physicalQuantity', header: 'Physical qty', render: (row) => formatNumber(row.physicalQuantity) },
    { key: 'reservedQuantity', header: 'Reserved qty', render: (row) => formatNumber(row.reservedQuantity) },
    { key: 'availableQuantity', header: 'Available qty', render: (row) => formatNumber(row.availableQuantity) },
    {
      key: 'estimatedPurchaseValue',
      header: 'Est. purchase value',
      render: (row) => formatCurrency(row.estimatedPurchaseValue),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className={cn(row.isExpired && 'font-medium text-danger')}>{row.status}</span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Unique medicines" value={healthKpis.totalMedicines} tone="primary" />
        <StatCard label="Total batches" value={healthKpis.totalBatches} tone="info" />
        <StatCard label="Total physical stock" value={healthKpis.totalPhysical} tone="neutral" />
        <StatCard label="Total reserved stock" value={healthKpis.totalReserved} tone="pending" />
        <StatCard label="Total available stock" value={healthKpis.totalAvailable} tone="primary" />
        <StatCard label="Low stock medicines" value={healthKpis.lowStockMedicines} tone="pending" />
        <StatCard label="Out of stock medicines" value={healthKpis.outOfStockMedicines} tone="danger" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card title="Expiry analytics (cumulative buckets)">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Expiring within 30 days</dt>
              <dd className="font-medium text-ink">{formatNumber(expiryBuckets.within30)} batches</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Within 60 days (cumulative)</dt>
              <dd className="font-medium text-ink">{formatNumber(expiryBuckets.within60Cumulative)} batches</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Within 90 days (cumulative)</dt>
              <dd className="font-medium text-ink">{formatNumber(expiryBuckets.within90Cumulative)} batches</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Already expired batches</dt>
              <dd className="font-medium text-danger">{formatNumber(expiryBuckets.expiredBatches)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Expired stock quantity</dt>
              <dd className="font-medium text-ink">{formatNumber(expiryBuckets.expiredQuantity)} units</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Est. expired stock value (purchase)</dt>
              <dd className="font-medium text-ink">{formatCurrency(expiryBuckets.expiredPurchaseValue)}</dd>
            </div>
          </dl>
        </Card>
        <Card title="Estimated inventory valuation" description="Not sales revenue. Expired stock excluded from active totals.">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Active purchase-cost valuation</dt>
              <dd className="font-medium text-ink">{formatCurrency(valuation.purchaseActive)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Active selling-price valuation</dt>
              <dd className="font-medium text-ink">{formatCurrency(valuation.sellingActive)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Expired purchase valuation (separate)</dt>
              <dd className="font-medium text-danger">{formatCurrency(valuation.expiredPurchase)}</dd>
            </div>
          </dl>
        </Card>
        <Card title="Top requested medicines" description="From filtered reservation period.">
          {medicineDemand.length ? (
            <SimpleHorizontalBarChart data={medicineDemand} />
          ) : (
            <ChartEmptyState title="No reservation demand in period" />
          )}
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card title="Inventory stock distribution">
          {stockDistribution.length ? (
            <SimpleBarChart data={stockDistribution} dataKey="available" xKey="name" seriesLabel="Available units" />
          ) : (
            <ChartEmptyState />
          )}
        </Card>
        <Card title="Batch expiry analysis (non-overlapping)">
          {expiryChart.length ? (
            <SimpleBarChart data={expiryChart} dataKey="batches" xKey="name" seriesLabel="Batches" />
          ) : (
            <ChartEmptyState />
          )}
        </Card>
        <Card title="Low stock medicines" className="lg:col-span-2">
          {lowStockChart.length ? (
            <SimpleHorizontalBarChart
              data={lowStockChart}
              dataKey="available"
              seriesLabel="Available units"
            />
          ) : (
            <ChartEmptyState title="No low stock medicines" />
          )}
        </Card>
        <Card title="Inventory valuation chart" className="lg:col-span-2">
          <SimpleBarChart
            data={[
              { name: 'Purchase (active)', batches: valuation.purchaseActive },
              { name: 'Selling (active)', batches: valuation.sellingActive },
              { name: 'Expired purchase', batches: valuation.expiredPurchase },
            ]}
            dataKey="batches"
            xKey="name"
            seriesLabel="Estimated value (₹)"
          />
        </Card>
      </section>

      <Card title="Inventory report" padded={false}>
        <div className="border-b border-line px-4 py-4 sm:px-5">
          <SearchInput
            label="Search medicines"
            value={inventorySearch}
            onChange={(event) => onInventorySearchChange(event.target.value)}
          />
        </div>
        <div className="hidden md:block">
          <DataTable
            columns={inventoryColumns}
            rows={inventoryRows}
            getRowKey={(row) => row.id}
            emptyTitle={emptyInventoryTitle}
            emptyDescription={emptyInventoryDescription}
          />
        </div>
        {inventoryTotal > 0 ? (
          <Pagination
            page={inventoryPage}
            pageCount={inventoryPageCount}
            total={inventoryTotal}
            pageSize={pageSize}
            onPageChange={onInventoryPageChange}
          />
        ) : null}
      </Card>

      <Card title="Batch expiry report" padded={false}>
        <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3 sm:px-5">
          {[
            { value: '30', label: '≤30 days' },
            { value: '60', label: '≤60 days' },
            { value: '90', label: '≤90 days' },
            { value: 'expired', label: 'Expired' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onExpiryFilterChange(option.value)}
              className={cn(
                'rounded-full px-3 py-1 text-sm',
                expiryFilter === option.value
                  ? 'bg-mint text-primary'
                  : 'bg-canvas text-muted hover:text-ink',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <DataTable
          columns={expiryColumns}
          rows={expiryRows}
          getRowKey={(row) => `${row.batchNumber}-${row.expiryDate}`}
          emptyTitle="No batches in this expiry bucket"
          emptyDescription="Try another expiry filter."
        />
      </Card>

      <Card title="Stock adjustment history">
        {adjustmentRows.length ? (
          <DataTable
            columns={[
              { key: 'medicineName', header: 'Medicine', render: (row) => row.medicineName },
              { key: 'batchNumber', header: 'Batch', render: (row) => row.batchNumber },
              { key: 'type', header: 'Adjustment type', render: (row) => row.type },
              { key: 'quantity', header: 'Quantity', render: (row) => row.quantity },
              { key: 'reason', header: 'Reason', render: (row) => row.reason },
              { key: 'date', header: 'Date', render: (row) => formatDate(row.date) },
              { key: 'updatedBy', header: 'Updated by', render: (row) => row.updatedBy },
            ]}
            rows={adjustmentRows}
            getRowKey={(row) => `${row.batchNumber}-${row.date}`}
          />
        ) : (
          <EmptyState
            title="No adjustment history"
            description="Adjustments appear here after you use stock adjustment in Inventory. Mock seed data does not include historical adjustments."
          />
        )}
      </Card>
    </div>
  )
}
