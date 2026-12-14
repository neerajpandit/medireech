import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { OWNER_SETUP_METHOD, OWNER_SETUP_METHOD_LABELS } from '../../../constants/pharmacyOwners'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { TemporaryPasswordRevealCard } from '../components/owners/TemporaryPasswordRevealCard'
import { usePharmacyOwners } from '../context/PharmacyOwnersProvider'
import { canCreateInvitation } from '../utils/ownerQueries'
import { ownerInvitationSchema } from '../utils/ownerInvitationSchema'

export function CreateOwnerInvitationPage() {
  const user = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedPharmacy = searchParams.get('pharmacy')
  const [step, setStep] = useState(preselectedPharmacy ? 2 : 1)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [transientPassword, setTransientPassword] = useState(null)

  const { ensureLoaded, loadState, pharmacies, ownerRecords, invitations, credentials, createOwnerAccount } =
    usePharmacyOwners()

  const actor = useMemo(
    () => ({ id: user?.id ?? user?.email, name: user?.name ?? 'Admin', role: user?.role }),
    [user],
  )

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  useEffect(() => {
    return () => setTransientPassword(null)
  }, [])

  const eligiblePharmacies = useMemo(
    () =>
      pharmacies.filter((pharmacy) => {
        const owner = ownerRecords.find((row) => row.pharmacyId === pharmacy.id)
        return canCreateInvitation(pharmacy, owner, invitations, credentials).ok
      }),
    [pharmacies, ownerRecords, invitations, credentials],
  )

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ownerInvitationSchema),
    defaultValues: {
      pharmacyId: preselectedPharmacy ?? '',
      fullName: '',
      username: '',
      password: '',
      email: '',
      mobile: '',
      setupMethod: OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION,
    },
  })

  const pharmacyId = watch('pharmacyId')
  const setupMethod = watch('setupMethod')
  const selectedPharmacy = pharmacies.find((row) => row.id === pharmacyId)
  const values = watch()

  if (user?.role !== ROLES.SUPER_ADMIN) {
    return <Navigate to={routePaths.admin.pharmacyOwners} replace />
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return <PageLoadingState label="Loading pharmacies…" />
  }

  const clearPasswordAndNavigate = (ownerId) => {
    setTransientPassword(null)
    navigate(routePaths.admin.pharmacyOwnerDetail(ownerId))
  }

  const onCreate = handleSubmit(async (payload) => {
    if (submitting) return
    setSubmitting(true)
    const response = await createOwnerAccount(payload, actor)
    setSubmitting(false)
    if (!response.ok) return
    setResult(response)
    if (response.tempPassword) {
      setTransientPassword(response.tempPassword)
    }
    setStep(4)
  })

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Create pharmacy owner account"
        description="Creates a pharmacy owner account that can sign in with username and password."
        actions={
          <Button variant="outline" to={routePaths.admin.pharmacyOwners}>
            Back to directory
          </Button>
        }
      />

      {step === 1 ? (
        <Card title="Step 1 — Select pharmacy">
          <Select
            label="Eligible pharmacy"
            options={[
              { value: '', label: 'Select pharmacy' },
              ...eligiblePharmacies.map((pharmacy) => ({
                value: pharmacy.id,
                label: `${pharmacy.pharmacy.name} (${pharmacy.registrationId})`,
              })),
            ]}
            error={errors.pharmacyId?.message}
            {...register('pharmacyId')}
          />
          <Button className="mt-4" disabled={!pharmacyId} onClick={() => setStep(2)}>
            Continue
          </Button>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card title="Step 2 — Owner information">
          <div className="space-y-4">
            <Input label="Owner full name" error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Username" error={errors.username?.message} {...register('username')} />
            <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />
            <Input label="Email address" error={errors.email?.message} {...register('email')} />
            <Input label="Mobile number" error={errors.mobile?.message} {...register('mobile')} />
            <Input label="Role" value="PHARMACY_OWNER" readOnly disabled />
            {selectedPharmacy ? (
              <p className="text-sm text-muted">
                Pharmacy: {selectedPharmacy.pharmacy.name} · {selectedPharmacy.registrationId}
              </p>
            ) : null}
          </div>
          <div className="mt-6 space-y-3">
            <p className="text-sm font-medium text-ink">Account setup method</p>
            <label className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-[:checked]:border-primary">
              <input
                type="radio"
                className="mt-1"
                value={OWNER_SETUP_METHOD.PASSWORD_SETUP_INVITATION}
                {...register('setupMethod')}
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  {OWNER_SETUP_METHOD_LABELS.PASSWORD_SETUP_INVITATION}
                </span>
                <span className="text-sm text-muted">
                  Owner receives an invitation and sets their own password through the setup flow.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-[:checked]:border-primary">
              <input type="radio" className="mt-1" value={OWNER_SETUP_METHOD.TEMPORARY_PASSWORD} {...register('setupMethod')} />
              <span>
                <span className="block text-sm font-medium text-ink">
                  {OWNER_SETUP_METHOD_LABELS.TEMPORARY_PASSWORD}
                </span>
                <span className="text-sm text-muted">
                  System generates a temporary password for one-time display (mock only).
                </span>
              </span>
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button onClick={() => setStep(3)}>Review</Button>
          </div>
        </Card>
      ) : null}

      {step === 3 ? (
        <Card title="Step 3 — Review">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Pharmacy</dt>
              <dd>{selectedPharmacy?.pharmacy.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Registration ID</dt>
              <dd>{selectedPharmacy?.registrationId}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Owner</dt>
              <dd>{values.fullName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Username</dt>
              <dd>{values.username}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Email</dt>
              <dd>{values.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Mobile</dt>
              <dd>{values.mobile}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Setup method</dt>
              <dd>{OWNER_SETUP_METHOD_LABELS[values.setupMethod] ?? values.setupMethod}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted">
            {setupMethod === OWNER_SETUP_METHOD.TEMPORARY_PASSWORD
              ? 'Temporary credentials expire 24 hours after issuance (mock). Account stays invited until activation.'
              : 'Invitation expires 24 hours after creation (mock).'}
          </p>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button disabled={submitting} onClick={onCreate}>
              {submitting ? 'Creating…' : 'Confirm and create account'}
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 4 && result ? (
        <>
          {result.setupMethod === OWNER_SETUP_METHOD.TEMPORARY_PASSWORD && transientPassword ? (
            <TemporaryPasswordRevealCard
              password={transientPassword}
              ownerLabel={values.fullName}
              onDone={() => clearPasswordAndNavigate(result.ownerId)}
            />
          ) : (
            <Card title="Step 4 — Invitation created">
              <p className="text-sm text-ink">Mock invitation ID: {result.invitationId}</p>
              <p className="mt-2 text-sm text-muted">No email or SMS was sent. Tokens are not shown in this UI.</p>
              <Button className="mt-4" onClick={() => clearPasswordAndNavigate(result.ownerId)}>
                View owner details
              </Button>
            </Card>
          )}
        </>
      ) : null}
    </div>
  )
}
