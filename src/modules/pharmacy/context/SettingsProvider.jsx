import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { pharmacyApi } from '../../../services/pharmacyApi'
import {
  mapFormAddressToApi,
  mapFormHoursToApi,
  mapPharmacyProfileToSettings,
  mapStaffFromApi,
} from '../utils/pharmacyMappers'

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [settings, setSettings] = useState(null)
  const [staff, setStaff] = useState([])

  const loadFromApi = useCallback(async () => {
    const profileResult = await pharmacyApi.getMyProfile()
    const mapped = mapPharmacyProfileToSettings(profileResult.pharmacy, profileResult.pharmacy?.owner)
    setSettings(mapped)

    try {
      const staffResult = await pharmacyApi.listStaff({ limit: 100 })
      setStaff((staffResult.data.staff || []).map(mapStaffFromApi).filter(Boolean))
    } catch {
      setStaff([])
    }
  }, [])

  const ensureLoaded = useCallback(() => {
    if (loadState.status !== 'idle') return
    setLoadState({ status: 'loading', error: null })
    loadFromApi()
      .then(() => setLoadState({ status: 'success', error: null }))
      .catch((error) => setLoadState({ status: 'error', error: error.message ?? 'Could not load settings.' }))
  }, [loadFromApi, loadState.status])

  const applyPharmacy = useCallback((pharmacy) => {
    setSettings(mapPharmacyProfileToSettings(pharmacy, pharmacy?.owner))
  }, [])

  const saveProfile = useCallback(async (profile) => {
    try {
      const result = await pharmacyApi.updateMyProfile({
        pharmacyName: profile.pharmacyName,
        phone: profile.mobile,
        email: profile.email,
      })
      applyPharmacy(result.pharmacy)
      toast.success('Profile saved')
      return { ok: true }
    } catch (error) {
      toast.error(error.message ?? 'Unable to save profile')
      return { ok: false }
    }
  }, [applyPharmacy])

  const saveAddress = useCallback(async (address) => {
    try {
      const result = await pharmacyApi.updateMyProfile({
        address: mapFormAddressToApi(address),
      })
      applyPharmacy(result.pharmacy)
      toast.success('Address saved')
      return { ok: true }
    } catch (error) {
      toast.error(error.message ?? 'Unable to save address')
      return { ok: false }
    }
  }, [applyPharmacy])

  const saveOperatingHours = useCallback(async (operatingHours) => {
    try {
      const result = await pharmacyApi.updateMyProfile({
        openingHours: mapFormHoursToApi(operatingHours),
      })
      applyPharmacy(result.pharmacy)
      toast.success('Operating hours saved')
      return { ok: true }
    } catch (error) {
      toast.error(error.message ?? 'Unable to save operating hours')
      return { ok: false }
    }
  }, [applyPharmacy])

  const saveLicenceMeta = useCallback((licenceMeta) => {
    setSettings((current) => ({
      ...current,
      licence: { ...current.licence, ...licenceMeta },
    }))
    toast.message('Licence details are stored locally until document APIs are added')
  }, [])

  const updateLicenceDocument = useCallback((fileName) => {
    setSettings((current) => ({
      ...current,
      licence: {
        ...current.licence,
        licenceDocument: {
          ...current.licence.licenceDocument,
          fileName,
          status: 'PENDING_REVIEW',
          adminFeedback: null,
        },
      },
    }))
    toast.message('Document upload is not available yet')
  }, [])

  const updateAdditionalDocument = useCallback((documentId, fileName) => {
    setSettings((current) => ({
      ...current,
      licence: {
        ...current.licence,
        additionalDocuments: current.licence.additionalDocuments.map((doc) =>
          doc.id === documentId
            ? { ...doc, fileName, status: 'PENDING_REVIEW', adminFeedback: null }
            : doc,
        ),
      },
    }))
    toast.message('Document upload is not available yet')
  }, [])

  const saveNotificationPreferences = useCallback(async (notificationPreferences) => {
    try {
      await pharmacyApi.updateNotificationPreferences({
        reservationUpdates: notificationPreferences.newReservation,
        pharmacyUpdates: notificationPreferences.verificationUpdate,
      })
      setSettings((current) => ({ ...current, notificationPreferences }))
      toast.success('Notification preferences saved')
    } catch (error) {
      toast.error(error.message ?? 'Unable to save notification preferences')
    }
  }, [])

  const inviteStaffMember = useCallback(async (payload) => {
    try {
      const result = await pharmacyApi.inviteStaff({
        fullName: payload.name,
        username: payload.username,
        password: payload.password,
        email: payload.email,
        mobileNumber: payload.mobile,
        designation: payload.role,
      })
      const member = mapStaffFromApi(result.staff)
      setStaff((current) => [member, ...current])
      toast.success('Staff account created')
      return member
    } catch (error) {
      toast.error(error.message ?? 'Unable to create staff account')
      return null
    }
  }, [])

  const updateStaffMember = useCallback(async (staffId, updates) => {
    try {
      const result = await pharmacyApi.updateStaff(staffId, {
        designation: updates.role,
      })
      const member = mapStaffFromApi(result.staff)
      setStaff((current) => current.map((row) => (row.id === staffId ? member : row)))
      toast.success('Staff updated')
    } catch (error) {
      toast.error(error.message ?? 'Unable to update staff')
    }
  }, [])

  const deactivateStaffMember = useCallback(async (staffId) => {
    try {
      const result = await pharmacyApi.updateStaff(staffId, { employmentStatus: 'INACTIVE' })
      const member = mapStaffFromApi(result.staff)
      setStaff((current) => current.map((row) => (row.id === staffId ? member : row)))
      toast.success('Staff deactivated')
    } catch (error) {
      toast.error(error.message ?? 'Unable to deactivate staff')
    }
  }, [])

  const value = useMemo(
    () => ({
      loadState,
      settings,
      staff,
      ensureLoaded,
      saveProfile,
      saveAddress,
      saveOperatingHours,
      saveLicenceMeta,
      updateLicenceDocument,
      updateAdditionalDocument,
      saveNotificationPreferences,
      inviteStaffMember,
      updateStaffMember,
      deactivateStaffMember,
    }),
    [
      loadState,
      settings,
      staff,
      ensureLoaded,
      saveProfile,
      saveAddress,
      saveOperatingHours,
      saveLicenceMeta,
      updateLicenceDocument,
      updateAdditionalDocument,
      saveNotificationPreferences,
      inviteStaffMember,
      updateStaffMember,
      deactivateStaffMember,
    ],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettings must be used within SettingsProvider')
  return context
}
