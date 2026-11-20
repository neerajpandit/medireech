import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { INDIAN_PIN_REGEX, SERVICE_AREA_STATUS } from '../../../constants/serviceAreas'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { fieldClassName } from '../../../components/ui/fieldStyles'
import { useServiceAreas } from '../context/ServiceAreasProvider'

const emptyForm = {
  name: '',
  country: 'India',
  state: '',
  district: '',
  city: '',
  description: '',
  pinCodesText: '',
  customerSearchEnabled: true,
  pharmacyOnboardingAllowed: true,
  status: SERVICE_AREA_STATUS.ACTIVE,
}

function parsePinCodes(text) {
  return [...new Set(text.split(/[\s,]+/).map((pin) => pin.trim()).filter(Boolean))]
}

export function ServiceAreaFormPage({ mode = 'create' }) {
  const { areaId } = useParams()
  const navigate = useNavigate()
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const actor = { name: user?.name ?? 'Admin', role: user?.role }

  const { ensureLoaded, loadState, getAreaById, createArea, updateArea, validatePinCodes } = useServiceAreas()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(emptyForm)
  const [pinError, setPinError] = useState('')

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const existing = mode === 'edit' ? getAreaById(areaId) : null
  const pinCodes = useMemo(() => parsePinCodes(form.pinCodesText), [form.pinCodesText])

  useEffect(() => {
    if (!existing) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate edit form when mock area loads
    setForm({
      name: existing.name,
      country: existing.country,
      state: existing.state,
      district: existing.district,
      city: existing.city,
      description: existing.description ?? '',
      pinCodesText: existing.pinCodes.join(', '),
      customerSearchEnabled: existing.customerSearchEnabled,
      pharmacyOnboardingAllowed: existing.pharmacyOnboardingAllowed,
      status: existing.status,
    })
  }, [existing])

  if (!isSuperAdmin) {
    if (mode === 'edit' && areaId) {
      return <Navigate to={routePaths.admin.serviceAreaDetail(areaId)} replace />
    }
    return <Navigate to={routePaths.admin.serviceAreas} replace />
  }

  if (loadState.status === 'success' && mode === 'edit' && !existing) {
    return <Navigate to={routePaths.admin.serviceAreas} replace />
  }

  const validatePins = () => {
    const invalid = pinCodes.filter((pin) => !INDIAN_PIN_REGEX.test(pin))
    if (invalid.length) {
      setPinError(`Invalid PIN format: ${invalid.join(', ')}`)
      return false
    }
    if (!pinCodes.length) {
      setPinError('At least one PIN code is required.')
      return false
    }
    const { ok, duplicates } = validatePinCodes(pinCodes, mode === 'edit' ? areaId : null)
    if (!ok) {
      setPinError(`PIN already assigned to another active area: ${duplicates.join(', ')}`)
      return false
    }
    setPinError('')
    return true
  }

  const canContinueStep1 = form.name && form.state && form.city && form.district

  const submit = async () => {
    if (!validatePins()) return
    const payload = {
      name: form.name.trim(),
      country: form.country.trim(),
      state: form.state.trim(),
      district: form.district.trim(),
      city: form.city.trim(),
      description: form.description.trim(),
      pinCodes,
      customerSearchEnabled: form.customerSearchEnabled,
      pharmacyOnboardingAllowed: form.pharmacyOnboardingAllowed,
      status: form.status,
    }
    if (mode === 'edit' && existing) {
      const result = await updateArea(existing.id, payload, actor)
      if (result.ok) navigate(routePaths.admin.serviceAreaDetail(existing.id))
      return
    }
    const result = await createArea(payload, actor)
    if (result.ok) navigate(routePaths.admin.serviceAreaDetail(result.id))
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title={mode === 'edit' ? 'Edit service area' : 'Create service area'}
        description="Define geographic coverage with validated Indian PIN codes."
        actions={
          <Button
            variant="outline"
            to={mode === 'edit' && existing ? routePaths.admin.serviceAreaDetail(existing.id) : routePaths.admin.serviceAreas}
          >
            Cancel
          </Button>
        }
      />

      {step === 1 ? (
        <Card title="Step 1 — Location">
          <div className="space-y-4">
            <Input label="Area name" value={form.name} onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))} />
            <Input label="Country" value={form.country} onChange={(e) => setForm((c) => ({ ...c, country: e.target.value }))} />
            <Input label="State" value={form.state} onChange={(e) => setForm((c) => ({ ...c, state: e.target.value }))} />
            <Input label="District" value={form.district} onChange={(e) => setForm((c) => ({ ...c, district: e.target.value }))} />
            <Input label="City" value={form.city} onChange={(e) => setForm((c) => ({ ...c, city: e.target.value }))} />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">Description</span>
              <textarea
                className={fieldClassName(false)}
                rows={3}
                value={form.description}
                onChange={(e) => setForm((c) => ({ ...c, description: e.target.value }))}
              />
            </label>
          </div>
          <Button className="mt-4" disabled={!canContinueStep1} onClick={() => setStep(2)}>
            Continue
          </Button>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card title="Step 2 — PIN codes & flags">
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-ink">PIN codes (comma or space separated)</span>
              <textarea
                className={fieldClassName(Boolean(pinError))}
                rows={4}
                value={form.pinCodesText}
                onChange={(e) => setForm((c) => ({ ...c, pinCodesText: e.target.value }))}
              />
              {pinError ? <span className="text-sm text-danger">{pinError}</span> : null}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border"
                checked={form.customerSearchEnabled}
                onChange={(e) => setForm((c) => ({ ...c, customerSearchEnabled: e.target.checked }))}
              />
              Customer search enabled
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border"
                checked={form.pharmacyOnboardingAllowed}
                onChange={(e) => setForm((c) => ({ ...c, pharmacyOnboardingAllowed: e.target.checked }))}
              />
              Pharmacy onboarding allowed
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              onClick={() => {
                if (validatePins()) setStep(3)
              }}
            >
              Review
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 3 ? (
        <Card title="Step 3 — Review">
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-muted">Name</dt>
              <dd className="font-medium">{form.name}</dd>
            </div>
            <div>
              <dt className="text-muted">Location</dt>
              <dd className="font-medium">
                {form.city}, {form.district}, {form.state}, {form.country}
              </dd>
            </div>
            <div>
              <dt className="text-muted">PIN codes</dt>
              <dd className="font-medium">{pinCodes.join(', ')}</dd>
            </div>
            <div>
              <dt className="text-muted">Flags</dt>
              <dd className="font-medium">
                Search {form.customerSearchEnabled ? 'on' : 'off'} · Onboarding {form.pharmacyOnboardingAllowed ? 'on' : 'off'}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button onClick={submit}>{mode === 'edit' ? 'Save changes' : 'Create area'}</Button>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
