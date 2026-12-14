import { formatCurrency } from '../../../utils/format'

export function resolveMoneyMetric(metric, { partialLabel = 'Partial data' } = {}) {
  if (metric == null) {
    return { display: 'Not available', tone: 'muted', hint: 'No metric returned from API.' }
  }

  if (typeof metric === 'number') {
    return { display: formatCurrency(metric), tone: 'ink', hint: null }
  }

  if (metric.status === 'available') {
    return { display: formatCurrency(metric.amount ?? 0), tone: 'ink', hint: null }
  }

  if (metric.status === 'partial') {
    return {
      display: formatCurrency(metric.amount ?? 0),
      tone: 'ink',
      hint: metric.note ?? partialLabel,
    }
  }

  if (metric.status === 'restricted') {
    return {
      display: metric.amount != null ? formatCurrency(metric.amount) : 'Restricted',
      tone: 'muted',
      hint: metric.reason ?? 'Hidden for your role.',
    }
  }

  if (metric.status === 'not_implemented' || metric.status === 'not_available') {
    return { display: 'Not available', tone: 'muted', hint: metric.reason ?? null }
  }

  return { display: 'Not available', tone: 'muted', hint: null }
}