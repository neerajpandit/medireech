import { useEffect, useState } from 'react'
import { useMatches } from 'react-router-dom'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { PageLoadingState } from '../../../components/feedback/PageLoadingState'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { ROLES } from '../../../constants/roles'
import { useAuth } from '../../../hooks/useAuth'
import { formatDateTime } from '../../../utils/format'
import { usePlatformSettings } from '../context/PlatformSettingsProvider'

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'reservation', label: 'Reservation' },
  { id: 'customer', label: 'Customer' },
  { id: 'pharmacy', label: 'Pharmacy' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'security', label: 'Security' },
  { id: 'maintenance', label: 'Maintenance' },
]

function SettingsField({ label, value, onChange, readOnly, type = 'text' }) {
  if (typeof value === 'boolean') {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-border"
          checked={value}
          disabled={readOnly}
          onChange={(e) => onChange(e.target.checked)}
        />
        {label}
      </label>
    )
  }
  return <Input label={label} type={type} value={value ?? ''} readOnly={readOnly} disabled={readOnly} onChange={(e) => onChange(e.target.value)} />
}

export function PlatformSettingsPage() {
  const user = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const readOnly = !isSuperAdmin
  const actor = { name: user?.name ?? 'Admin', role: user?.role }

  const matches = useMatches()
  const route = [...matches].reverse().find((m) => m.handle?.title)

  const { loadState, settings, ensureLoaded, saveSection } = usePlatformSettings()
  const [activeTab, setActiveTab] = useState('general')
  const [draftOverride, setDraftOverride] = useState(null)

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const draft =
    draftOverride ?? (settings?.[activeTab] ? structuredClone(settings[activeTab]) : null)

  const selectTab = (tabId) => {
    setActiveTab(tabId)
    setDraftOverride(null)
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return <PageLoadingState label="Loading platform settings…" />
  }

  if (loadState.status === 'error') {
    return <ErrorState title="Could not load settings" description={loadState.error} onRetry={ensureLoaded} />
  }

  if (!settings || !draft) return null

  const updateField = (key, value) => {
    setDraftOverride((current) => ({ ...(current ?? structuredClone(settings[activeTab])), [key]: value }))
  }

  const renderFields = () => {
    if (activeTab === 'maintenance') {
      return (
        <div className="space-y-4">
          <SettingsField label="Maintenance mode" value={draft.maintenanceMode} onChange={(v) => updateField('maintenanceMode', v)} readOnly={readOnly} />
          <SettingsField label="Maintenance message" value={draft.maintenanceMessage} onChange={(v) => updateField('maintenanceMessage', v)} readOnly={readOnly} />
          <p className="text-sm font-medium text-ink">Feature flags</p>
          {Object.entries(draft.featureFlags ?? {}).map(([key, value]) => (
            <SettingsField
              key={key}
              label={key}
              value={value}
              onChange={(v) => updateField('featureFlags', { ...draft.featureFlags, [key]: v })}
              readOnly={readOnly}
            />
          ))}
        </div>
      )
    }

    return (
      <div className="space-y-4">
        {Object.entries(draft).map(([key, value]) => {
          if (typeof value === 'object') return null
          const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
          if (typeof value === 'boolean') {
            return <SettingsField key={key} label={label} value={value} onChange={(v) => updateField(key, v)} readOnly={readOnly} />
          }
          const type = key.toLowerCase().includes('minutes') || key.toLowerCase().includes('days') ? 'number' : 'text'
          return (
            <SettingsField
              key={key}
              label={label}
              value={String(value ?? '')}
              type={type}
              onChange={(v) => updateField(key, type === 'number' ? Number(v) : v)}
              readOnly={readOnly}
            />
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={route?.handle?.title ?? 'Platform Settings'}
        description={
          readOnly
            ? 'Read-only view for Operations Admin — changes require Super Admin.'
            : (route?.handle?.description ?? 'Configure platform-wide behaviour.')
        }
      />

      <p className="text-sm text-muted">
        Last updated {formatDateTime(settings.updatedAt)} by {settings.updatedBy}
      </p>

      <div className="flex flex-wrap gap-2 border-b border-border pb-2">
        {TABS.map((tab) => (
          <Button key={tab.id} size="sm" variant={activeTab === tab.id ? 'primary' : 'ghost'} onClick={() => selectTab(tab.id)}>
            {tab.label}
          </Button>
        ))}
      </div>

      <Card title={TABS.find((t) => t.id === activeTab)?.label}>
        {renderFields()}
        {isSuperAdmin ? (
          <Button
            className="mt-4"
            onClick={() => {
              saveSection(activeTab, draft, actor)
              setDraftOverride(null)
            }}
          >
            Save section
          </Button>
        ) : null}
      </Card>
    </div>
  )
}
