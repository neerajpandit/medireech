import {
  Banknote,
  CreditCard,
  Package,
  Receipt,
  ShoppingCart,
  Smartphone,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { ActivityList } from '../../../../components/ui/ActivityList'
import { Card } from '../../../../components/ui/Card'
import { ChartEmptyState } from '../../../../components/ui/ChartEmptyState'
import { SimpleBarChart } from '../../../../components/ui/SimpleBarChart'
import { SimplePieChart } from '../../../../components/ui/SimplePieChart'
import { formatCurrency, formatDate, formatDateTime } from '../../../../utils/format'
import { resolveMoneyMetric } from '../../utils/pharmacyDashboardDisplay'
import { PharmacyDashboardMetricCard } from './PharmacyDashboardMetricCard'

function mapMoney(metric) {
  const resolved = resolveMoneyMetric(metric)
  return { ...resolved, display: resolved.display, amount: metric?.amount ?? null, status: metric?.status }
}

export function PharmacyDashboardBusinessSections({ overview, rangeLabel }) {
  if (!overview) return null

  const sales = overview.sales
  const collection = overview.collection
  const purchases = overview.purchases
  const inventory = overview.inventory

  const totalSales = mapMoney(overview.businessSummary?.totalSales)
  const totalCollection = mapMoney(overview.businessSummary?.totalCollection)
  const totalPurchases = mapMoney(overview.businessSummary?.totalPurchases)
  const grossProfit = mapMoney(overview.businessSummary?.grossProfit)
  const netProfit = mapMoney(overview.businessSummary?.estimatedNetProfit)

  const salesVsPurchasesChart =
    overview.analytics?.salesVsPurchases?.map((row) => ({
      day: row.date,
      reservations: row.netSales,
      sales: row.netPurchases,
    })) ?? []

  const paymentPie =
    overview.analytics?.paymentMethodBreakdown
      ?.filter((row) => row.amount > 0)
      .map((row) => ({ name: row.name, value: row.amount })) ?? []

  const collectionTrend =
    overview.analytics?.dailyCollection?.map((row) => ({
      day: row.date,
      reservations: row.amount,
    })) ?? []

  const recentSales = (overview.recent?.sales ?? []).map((row) => ({
    id: row.id,
    at: row.createdAt,
    text: `${row.billNumber} · ${formatCurrency(row.grandTotal)} · ${row.paymentMode}`,
  }))

  const recentPurchases = (overview.recent?.purchases ?? []).map((row) => ({
    id: row.id,
    at: row.createdAt,
    text: `${row.receiptNumber} · ${formatCurrency(row.netPayable)} · ${row.supplierName ?? 'Supplier'}`,
  }))

  const recentMovements = (overview.recent?.stockMovements ?? []).map((row) => ({
    id: row.id,
    at: row.createdAt,
    text: `${row.movementType} ${row.batchNumber} · ${row.medicineName ?? 'Medicine'} (${row.quantity})`,
  }))

  return (
    <div className="space-y-6">
      <Card title="Business period" description={`Metrics below use server aggregates for ${rangeLabel}.`}>
        <p className="text-sm text-muted">
          Inventory valuation is an as-of snapshot ({inventory?.asOf ? formatDateTime(inventory.asOf) : 'now'}) and is
          not limited to the selected period.
        </p>
      </Card>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Business summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <PharmacyDashboardMetricCard label="Total sales (net)" metric={totalSales} tone="primary" icon={Receipt} />
          <PharmacyDashboardMetricCard
            label="Total collection"
            metric={totalCollection}
            tone="primary"
            icon={Wallet}
            hint={totalCollection.hint}
          />
          <PharmacyDashboardMetricCard
            label="Total purchases"
            metric={totalPurchases}
            tone="info"
            icon={ShoppingCart}
          />
          <PharmacyDashboardMetricCard label="Gross profit" metric={grossProfit} tone="pending" icon={TrendingUp} />
          <PharmacyDashboardMetricCard
            label="Est. net profit"
            metric={netProfit}
            tone="neutral"
            icon={TrendingUp}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Payments & outstanding</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <PharmacyDashboardMetricCard
            label="Cash collection"
            metric={{ display: formatCurrency(collection?.cashCollection ?? 0) }}
            icon={Banknote}
            hint={collection?.status === 'partial' ? collection.reason : null}
          />
          <PharmacyDashboardMetricCard
            label="UPI collection"
            metric={{ display: formatCurrency(collection?.upiCollection ?? 0) }}
            icon={Smartphone}
          />
          <PharmacyDashboardMetricCard
            label="Card collection"
            metric={{ display: formatCurrency(collection?.cardCollection ?? 0) }}
            icon={CreditCard}
          />
          <PharmacyDashboardMetricCard
            label="Supplier outstanding"
            metric={mapMoney(purchases?.supplierOutstanding)}
            tone="danger"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Sales detail</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <PharmacyDashboardMetricCard label="Total bills" metric={{ display: String(sales?.billCount ?? 0) }} icon={Receipt} />
          <PharmacyDashboardMetricCard
            label="Average bill"
            metric={{ display: formatCurrency(sales?.averageBillValue ?? 0) }}
          />
          <PharmacyDashboardMetricCard
            label="Gross sales"
            metric={{ display: formatCurrency(sales?.grossSales ?? 0) }}
            hint="Before bill discount"
          />
          <PharmacyDashboardMetricCard
            label="Discounts given"
            metric={{ display: formatCurrency(sales?.discountTotal ?? 0) }}
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2" title="Sales vs purchases" description="Daily net sales and purchases in range.">
          {salesVsPurchasesChart.length ? (
            <SimpleBarChart data={salesVsPurchasesChart} seriesLabel="Net sales" />
          ) : (
            <ChartEmptyState title="No sales or purchases in this period" />
          )}
        </Card>
        <Card title="Payment methods (counter)" description="From completed counter bills in range.">
          {paymentPie.length ? <SimplePieChart data={paymentPie} /> : <ChartEmptyState title="No counter payments" />}
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card title="Collection trend" description="Counter collections by day (sale grand totals).">
          {collectionTrend.length ? (
            <SimpleBarChart data={collectionTrend} seriesLabel="Collected" />
          ) : (
            <ChartEmptyState />
          )}
        </Card>
        <Card title="Purchase trend" description="Net payable from supplier purchases in range.">
          {overview.analytics?.dailyPurchases?.length ? (
            <SimpleBarChart
              data={overview.analytics.dailyPurchases.map((row) => ({
                day: row.date,
                reservations: row.netPurchases,
              }))}
              seriesLabel="Purchases"
            />
          ) : (
            <ChartEmptyState />
          )}
        </Card>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Inventory snapshot</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <PharmacyDashboardMetricCard
            label="Medicines"
            metric={{ display: String(inventory?.totalMedicines ?? 0) }}
            icon={Package}
          />
          <PharmacyDashboardMetricCard
            label="Available stock (units)"
            metric={{ display: String(inventory?.availableStock ?? 0) }}
          />
          <PharmacyDashboardMetricCard
            label="Inventory cost value"
            metric={mapMoney(inventory?.inventoryCostValuation)}
            hint={inventory?.inventoryCostValuation?.reason ?? inventory?.note}
          />
          <PharmacyDashboardMetricCard
            label="Low stock medicines"
            metric={{ display: String(inventory?.lowStock ?? 0) }}
          />
          <PharmacyDashboardMetricCard
            label="Out of stock"
            metric={{ display: String(inventory?.outOfStock ?? 0) }}
            tone="danger"
          />
          <PharmacyDashboardMetricCard
            label="Expiring soon (batches)"
            metric={{ display: String(inventory?.expiringSoon ?? 0) }}
            tone="pending"
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card title="Recent sales" description="Latest counter bills.">
          {recentSales.length ? <ActivityList items={recentSales} /> : <p className="text-sm text-muted">No sales yet.</p>}
        </Card>
        <Card title="Recent purchases" description="Latest supplier purchase receipts.">
          {recentPurchases.length ? (
            <ActivityList items={recentPurchases} />
          ) : (
            <p className="text-sm text-muted">No purchases recorded.</p>
          )}
        </Card>
      </section>

      <Card title="Recent stock movements" description={`Latest inventory movements · ${formatDate(new Date())}`}>
        {recentMovements.length ? (
          <ActivityList items={recentMovements} />
        ) : (
          <p className="text-sm text-muted">No stock movements recorded.</p>
        )}
      </Card>
    </div>
  )
}