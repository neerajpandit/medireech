import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { formatDateTime } from '../../../utils/format'
import { pharmacyApi } from '../../../services/pharmacyApi'

const requestSchema = z.object({
  explanation: z.string().trim().min(15, 'Explanation is required'),
  correctiveActions: z.string().trim().min(10, 'Describe corrective actions completed'),
  documentLabel: z.string().trim().min(3, 'Enter a mock document file name'),
})

export function PharmacyReactivation() {
  const [retryKey, setRetryKey] = useState(0)
  const [loadState, setLoadState] = useState({ status: 'idle', pharmacy: null, error: null })
  const [requests, setRequests] = useState([])

  useEffect(() => {
    let cancelled = false
    setLoadState({ status: 'loading', pharmacy: null, error: null })

    pharmacyApi
      .getMyProfile()
      .then((data) => {
        if (!cancelled) {
          setLoadState({ status: 'success', pharmacy: data.pharmacy ?? null, error: null })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadState({
            status: 'error',
            pharmacy: null,
            error: error.message ?? 'Could not load pharmacy status.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [retryKey])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: { explanation: '', correctiveActions: '', documentLabel: '' },
  })

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return <PageLoadingState label="Loading suspension details…" />
  }

  if (loadState.status === 'error') {
    return (
      <ErrorState
        title="Could not load suspension details"
        description={loadState.error}
        onRetry={() => setRetryKey((current) => current + 1)}
      />
    )
  }

  const pharmacy = loadState.pharmacy
  if (!pharmacy) {
    return (
      <ErrorState
        title="Pharmacy profile not found"
        description="No pharmacy is linked to this account yet."
      />
    )
  }

  const onSubmit = handleSubmit((values) => {
    const submittedAt = new Date().toISOString()
    setRequests((current) => [
      {
        id: `req_${Date.now()}`,
        explanation: values.explanation,
        correctiveActions: values.correctiveActions,
        documentLabel: values.documentLabel,
        submittedAt,
      },
      ...current,
    ])
    toast.success('Reactivation request submitted (mock)')
    reset()
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suspended account"
<<<<<<< HEAD
        description="Your pharmacy platform access is restricted until reactivation is approved by MediReech Super Admin."
=======
        description="Your pharmacy platform access is restricted until reactivation is approved by MediReach Super Admin."
>>>>>>> origin/feature/frontend-integration
      />

      <Card title={pharmacy.pharmacyName}>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Registration ID</dt>
            <dd className="font-medium">{pharmacy.pharmacyCode || pharmacy.registrationNumber}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Operational status</dt>
            <dd>{pharmacy.operationalStatus}</dd>
          </div>
        </dl>
        {pharmacy.actionRequiredReason ? (
          <p className="mt-3 text-sm text-ink">{pharmacy.actionRequiredReason}</p>
        ) : null}
        <p className="mt-3 text-xs text-muted">
          Support: platform-ops@medireech.example (mock contact for this UI phase).
        </p>
      </Card>

      <Card title="Reactivation requests">
        {requests.length ? (
          <ul className="space-y-3">
            {requests.map((req) => (
              <li key={req.id} className="rounded-lg border border-line p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{req.id}</span>
                  <span className="text-xs text-muted">{formatDateTime(req.submittedAt)}</span>
                </div>
                <p className="mt-2 text-sm text-muted">{req.explanation}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No requests submitted yet.</p>
        )}
      </Card>

      <Card title="Request reactivation">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input label="Reason for requesting reactivation" error={errors.explanation?.message} {...register('explanation')} />
          <Input
            label="Corrective actions completed"
            error={errors.correctiveActions?.message}
            {...register('correctiveActions')}
          />
          <Input
            label="Supporting document (mock file name)"
            hint="PDF or image file name only — no upload in this phase."
            error={errors.documentLabel?.message}
            {...register('documentLabel')}
          />
          <Button type="submit" loading={isSubmitting}>
            Submit reactivation request (mock)
          </Button>
        </form>
      </Card>
    </div>
  )
}
