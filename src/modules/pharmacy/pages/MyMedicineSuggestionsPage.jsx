import { Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Select } from '../../../components/ui/Select'
import { SUGGESTION_STATUS_LABELS } from '../../../constants/medicines'
import { routePaths } from '../../../routes/routePaths'
import { SuggestionMobileList, SuggestionTable } from '../../admin/components/medicines/SuggestionTable'
import { useMedicineCatalogue } from '../../admin/context/MedicineCatalogueProvider'

export function MyMedicineSuggestionsPage() {
  const { ensureLoaded, loadState, suggestions } = useMedicineCatalogue()
  const [status, setStatus] = useState('')

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const rows = useMemo(() => {
    let list = suggestions
    if (status) list = list.filter((row) => row.status === status)
    return list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
  }, [suggestions, status])

  const reviewPath = (id) => routePaths.pharmacy.medicineSuggestionDetail(id)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine suggestions"
        description="Track catalogue suggestions submitted by your pharmacy."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} to={routePaths.pharmacy.medicineSuggestionsNew}>
            Submit suggestion
          </Button>
        }
      />

      <Card title="Filters">
        <Select
          label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: '', label: 'All statuses' },
            ...Object.entries(SUGGESTION_STATUS_LABELS).map(([value, label]) => ({ value, label })),
          ]}
        />
      </Card>

      <Card title="My suggestions" padded={false}>
        {loadState.status === 'loading' ? (
          <PageLoadingState label="Loading suggestions…" bordered={false} />
        ) : (
          <>
            <div className="hidden lg:block">
              <SuggestionTable rows={rows} hasFilters={Boolean(status)} reviewPath={reviewPath} />
            </div>
            <div className="p-4 lg:hidden">
              <SuggestionMobileList rows={rows} hasFilters={Boolean(status)} reviewPath={reviewPath} />
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
