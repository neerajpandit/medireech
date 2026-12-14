import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { adminApi } from '../../../services/adminApi'
import { mapPlatformSettingsFromApi, platformSettingsToApi } from '../utils/adminMappers'
import { createAuditEntry } from '../utils/auditLogger'

const PlatformSettingsContext = createContext(null)

export function PlatformSettingsProvider({ children, appendAudit }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [settings, setSettings] = useState(null)

  const ensureLoaded = useCallback(() => {
    if (loadState.status === 'loading' || loadState.status === 'success') return
    setLoadState({ status: 'loading', error: null })
    adminApi
      .getPlatformSettings()
      .then((result) => {
        setSettings(mapPlatformSettingsFromApi(result.settings))
        setLoadState({ status: 'success', error: null })
      })
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Failed to load settings.' }))
  }, [loadState.status])

  const saveSection = useCallback(
    async (sectionKey, sectionData, actor) => {
      const next = {
        ...settings,
        [sectionKey]: sectionData,
        updatedAt: new Date().toISOString(),
        updatedBy: actor.name,
      }
      try {
        const result = await adminApi.updatePlatformSettings(platformSettingsToApi(next))
        setSettings({
          ...mapPlatformSettingsFromApi(result.settings),
          [sectionKey]: sectionData,
          updatedBy: actor.name,
        })
        appendAudit?.(
          createAuditEntry({
            actor,
            action: 'PLATFORM_SETTINGS_UPDATED',
            category: 'PLATFORM_SETTINGS',
            targetEntity: 'PlatformSettings',
            targetId: sectionKey,
          }),
        )
        toast.success('Settings saved')
        return { ok: true }
      } catch (error) {
        toast.error(error.message ?? 'Unable to save settings')
        return { ok: false }
      }
    },
    [appendAudit, settings],
  )

  const value = useMemo(
    () => ({ loadState, settings, ensureLoaded, saveSection }),
    [loadState, settings, ensureLoaded, saveSection],
  )

  return <PlatformSettingsContext.Provider value={value}>{children}</PlatformSettingsContext.Provider>
}

export function usePlatformSettings() {
  const ctx = useContext(PlatformSettingsContext)
  if (!ctx) throw new Error('usePlatformSettings must be used within PlatformSettingsProvider')
  return ctx
}
