import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { adminApi } from '../../../services/adminApi'
import { mapPlatformPharmacyFromApi } from '../utils/adminMappers'
import { activityEntry, credentialsChanged } from '../utils/approvedPharmacyWorkflow'
import {
  canApproveReactivation,
  canStartAdminReview,
  canSubmitOwnerRequest,
  getOpenReactivationRequest,
  timelineEntry,
} from '../utils/reactivationWorkflow'
import { resolvePharmacyIdForUser } from '../utils/pharmacyUser'

const ApprovedPharmaciesContext = createContext(null)

function updatePharmacy(list, pharmacyId, updater) {
  return list.map((pharmacy) => (pharmacy.id === pharmacyId ? updater(pharmacy) : pharmacy))
}

function appendHistory(historyMap, pharmacyId, entry) {
  return {
    ...historyMap,
    [pharmacyId]: [entry, ...(historyMap[pharmacyId] ?? [])],
  }
}

export function ApprovedPharmaciesProvider({ children }) {
  const [loadState, setLoadState] = useState({ status: 'idle', error: null })
  const [pharmacies, setPharmacies] = useState([])
  const [suspendedEnrichments, setSuspendedEnrichments] = useState({})
  const [reactivationRequests, setReactivationRequests] = useState([])
  const [suspensionHistory, setSuspensionHistory] = useState({})

  const loadBundle = useCallback((onSuccess, onError) => {
    adminApi
      .listPharmacies({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' })
      .then((result) => {
        const mapped = (result.data.pharmacies || [])
          .map(mapPlatformPharmacyFromApi)
          .filter((pharmacy) => pharmacy.verificationStatus === 'ACTIVE' || pharmacy.suspensionStatus === 'SUSPENDED')
        setPharmacies(mapped)
        setSuspendedEnrichments((current) => {
          const next = { ...current }
          for (const pharmacy of mapped) {
            if (pharmacy.suspensionStatus === 'SUSPENDED' && !next[pharmacy.id]) {
              next[pharmacy.id] = {
                suspensionCategory: 'OTHER',
                suspensionDetail: pharmacy.suspension?.reason,
                effectiveDate: pharmacy.suspension?.at,
                suspendedBy: pharmacy.suspension?.by,
                internalNotes: [],
                evidenceRefs: [],
                review: {
                  id: `rev_${pharmacy.id}`,
                  status: 'PENDING_REVIEW',
                  initiationType: null,
                  assignedTo: null,
                  startedAt: null,
                  internalInvestigationNotes: [],
                },
              }
            }
          }
          return next
        })
        onSuccess?.()
      })
      .catch((error) => onError?.(error))
  }, [])

  const ensureLoaded = useCallback(() => {
    if (loadState.status !== 'idle') return
    setLoadState({ status: 'loading', error: null })
    loadBundle(
      () => setLoadState({ status: 'success', error: null }),
      (error) => setLoadState({ status: 'error', error: error.message ?? 'Could not load pharmacies.' }),
    )
  }, [loadState.status, loadBundle])

  const reload = useCallback(() => {
    setLoadState({ status: 'loading', error: null })
    loadBundle(
      () => setLoadState({ status: 'success', error: null }),
      (error) => setLoadState({ status: 'error', error: error.message ?? 'Could not load pharmacies.' }),
    )
  }, [loadBundle])

  const getPharmacyById = useCallback(
    (pharmacyId) => pharmacies.find((pharmacy) => pharmacy.id === pharmacyId) ?? null,
    [pharmacies],
  )

  const getPharmacyForUser = useCallback(
    (user) => {
      const pharmacyId = resolvePharmacyIdForUser(user)
      if (!pharmacyId) return null
      return getPharmacyById(pharmacyId)
    },
    [getPharmacyById],
  )

  const getEnrichment = useCallback(
    (pharmacyId) => suspendedEnrichments[pharmacyId] ?? null,
    [suspendedEnrichments],
  )

  const getRequestsForPharmacy = useCallback(
    (pharmacyId) => reactivationRequests.filter((req) => req.pharmacyId === pharmacyId),
    [reactivationRequests],
  )

  const getTimeline = useCallback(
    (pharmacyId, ownerVisibleOnly = false) => {
      const entries = suspensionHistory[pharmacyId] ?? []
      if (!ownerVisibleOnly) return entries
      return entries.filter((entry) => entry.ownerVisible !== false)
    },
    [suspensionHistory],
  )

  const activateAccount = useCallback((pharmacyId, adminName) => {
    setPharmacies((current) =>
      updatePharmacy(current, pharmacyId, (pharmacy) => ({
        ...pharmacy,
        accountStatus: 'ACTIVE',
        deactivation: null,
        activityHistory: [
          activityEntry('account_activated', `Platform account activated by ${adminName}`, adminName),
          ...pharmacy.activityHistory,
        ],
      })),
    )
    toast.success('Account activated (mock)')
  }, [])

  const deactivateAccount = useCallback((pharmacyId, reason, adminName) => {
    setPharmacies((current) =>
      updatePharmacy(current, pharmacyId, (pharmacy) => ({
        ...pharmacy,
        accountStatus: 'INACTIVE',
        deactivation: { reason, at: new Date().toISOString(), by: adminName },
        activityHistory: [
          activityEntry(
            'account_deactivated',
            `Platform account deactivated by ${adminName} — ${reason}`,
            adminName,
          ),
          ...pharmacy.activityHistory,
        ],
      })),
    )
    toast.success('Account deactivated (mock)')
  }, [])

  const suspendPharmacy = useCallback(async (pharmacyId, reason, adminName) => {
    try {
      await adminApi.suspendPharmacy(pharmacyId, { reason })
    } catch (error) {
      toast.error(error.message ?? 'Unable to suspend pharmacy')
      return
    }
    const at = new Date().toISOString()
    setPharmacies((current) =>
      updatePharmacy(current, pharmacyId, (pharmacy) => ({
        ...pharmacy,
        verificationStatus: 'SUSPENDED',
        suspensionStatus: 'SUSPENDED',
        accountStatus: 'INACTIVE',
        suspension: { reason, at, by: adminName },
        activityHistory: [
          activityEntry('suspended', `Pharmacy suspended by ${adminName} — ${reason}`, adminName),
          ...pharmacy.activityHistory,
        ],
      })),
    )
    setSuspendedEnrichments((current) => ({
      ...current,
      [pharmacyId]: {
        suspensionCategory: 'OTHER',
        suspensionDetail: reason,
        effectiveDate: at,
        suspendedBy: adminName,
        internalNotes: [],
        evidenceRefs: [],
        review: {
          id: `rev_${pharmacyId}_${Date.now()}`,
          status: 'PENDING_REVIEW',
          initiationType: null,
          assignedTo: null,
          startedAt: null,
          internalInvestigationNotes: [],
        },
      },
    }))
    setSuspensionHistory((current) =>
      appendHistory(
        current,
        pharmacyId,
        timelineEntry('suspension_initiated', `Suspension initiated — ${reason}`, adminName, true, at),
      ),
    )
    toast.success('Pharmacy suspended')
  }, [])

  const updatePharmacyDetails = useCallback((pharmacyId, payload, adminName) => {
    setPharmacies((current) =>
      updatePharmacy(current, pharmacyId, (pharmacy) => {
        const nextPharmacy = {
          ...pharmacy,
          pharmacy: {
            ...pharmacy.pharmacy,
            name: payload.pharmacyName,
            registrationNumber: payload.registrationNumber,
            licenceNumber: payload.licenceNumber,
            contactNumber: payload.contactNumber,
            email: payload.email,
          },
          owner: {
            ...pharmacy.owner,
            fullName: payload.ownerName,
            email: payload.ownerEmail,
            mobile: payload.ownerMobile,
          },
          address: { ...pharmacy.address, ...payload.address },
        }
        const needsReverification = credentialsChanged(pharmacy, nextPharmacy)
        if (needsReverification) {
          nextPharmacy.verificationStatus = 'ACTION_REQUIRED'
          nextPharmacy.activityHistory = [
            activityEntry(
              'verification_flagged',
              `Mandatory credentials changed by ${adminName} — re-verification required`,
              adminName,
            ),
            ...nextPharmacy.activityHistory,
          ]
        } else {
          nextPharmacy.activityHistory = [
            activityEntry('profile_updated', `Pharmacy profile updated by ${adminName}`, adminName),
            ...nextPharmacy.activityHistory,
          ]
        }
        return nextPharmacy
      }),
    )
    toast.success('Pharmacy updated (mock)')
  }, [])

  const startAdminReview = useCallback((pharmacyId, reason, notes, adminName) => {
    const enrichment = suspendedEnrichments[pharmacyId]
    const check = canStartAdminReview(enrichment)
    if (!check.ok) {
      toast.error(check.reason)
      return
    }
    const at = new Date().toISOString()
    const reviewId = enrichment?.review?.id ?? `rev_${pharmacyId}_${Date.now()}`
    setSuspendedEnrichments((current) => ({
      ...current,
      [pharmacyId]: {
        ...current[pharmacyId],
        review: {
          id: reviewId,
          status: 'UNDER_REVIEW',
          initiationType: 'ADMIN_INITIATED',
          assignedTo: adminName,
          startedAt: at,
          internalInvestigationNotes: notes
            ? [{ id: `inv_${Date.now()}`, text: notes, author: adminName, at }]
            : (current[pharmacyId]?.review?.internalInvestigationNotes ?? []),
        },
      },
    }))
    setSuspensionHistory((current) =>
      appendHistory(
        current,
        pharmacyId,
        timelineEntry('review_initiated', `Admin-initiated review — ${reason}`, adminName, false, at),
      ),
    )
    toast.success('Review started (mock)')
  }, [suspendedEnrichments])

  const addInternalNote = useCallback((pharmacyId, text, adminName) => {
    const at = new Date().toISOString()
    setSuspendedEnrichments((current) => ({
      ...current,
      [pharmacyId]: {
        ...current[pharmacyId],
        internalNotes: [
          { id: `in_${Date.now()}`, text, author: adminName, at },
          ...(current[pharmacyId]?.internalNotes ?? []),
        ],
      },
    }))
    setSuspensionHistory((current) =>
      appendHistory(
        current,
        pharmacyId,
        timelineEntry('internal_note', 'Internal note added', adminName, false, at),
      ),
    )
    toast.success('Internal note saved (mock)')
  }, [])

  const requestAdditionalInfo = useCallback((pharmacyId, requestId, message, adminName) => {
    const at = new Date().toISOString()
    setReactivationRequests((current) =>
      current.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: 'ACTION_REQUIRED',
              ownerActionRequired: { message, requestedAt: at, requestedBy: adminName },
            }
          : req,
      ),
    )
    setSuspendedEnrichments((current) => ({
      ...current,
      [pharmacyId]: {
        ...current[pharmacyId],
        review: { ...current[pharmacyId].review, status: 'ACTION_REQUIRED' },
      },
    }))
    setSuspensionHistory((current) =>
      appendHistory(
        current,
        pharmacyId,
        timelineEntry('additional_info_requested', message, adminName, true, at),
      ),
    )
    toast.message('Owner notified in mock portal (mock)')
  }, [])

  const submitOwnerReactivationRequest = useCallback(
    (pharmacyId, payload, ownerName) => {
      const check = canSubmitOwnerRequest(reactivationRequests, pharmacyId)
      if (!check.ok) {
        toast.error(check.reason)
        return
      }
      const at = new Date().toISOString()
      if (check.respondTo) {
        setReactivationRequests((current) =>
          current.map((req) =>
            req.id === check.respondTo
              ? {
                  ...req,
                  status: 'UNDER_REVIEW',
                  explanation: payload.explanation,
                  correctiveActions: payload.correctiveActions,
                  documents: payload.documents,
                  ownerActionRequired: null,
                }
              : req,
          ),
        )
        setSuspendedEnrichments((current) => ({
          ...current,
          [pharmacyId]: {
            ...current[pharmacyId],
            review: { ...current[pharmacyId].review, status: 'UNDER_REVIEW' },
          },
        }))
        setSuspensionHistory((current) =>
          appendHistory(
            current,
            pharmacyId,
            timelineEntry('documents_submitted', 'Owner submitted requested information', ownerName, true, at),
          ),
        )
        toast.success('Response submitted (mock)')
        return
      }

      const requestId = `req_${pharmacyId}_${Date.now()}`
      const reviewId = suspendedEnrichments[pharmacyId]?.review?.id ?? `rev_${pharmacyId}_${Date.now()}`
      const newRequest = {
        id: requestId,
        pharmacyId,
        initiatedBy: ownerName,
        initiationType: 'PHARMACY_INITIATED',
        submittedAt: at,
        status: 'SUBMITTED',
        explanation: payload.explanation,
        correctiveActions: payload.correctiveActions,
        documents: payload.documents,
        reviewer: null,
        reviewNotes: null,
        ownerActionRequired: null,
        rejection: null,
        decisionAt: null,
      }
      setReactivationRequests((current) => [newRequest, ...current])
      setSuspendedEnrichments((current) => ({
        ...current,
        [pharmacyId]: {
          ...current[pharmacyId],
          review: {
            id: reviewId,
            status: 'UNDER_REVIEW',
            initiationType: 'PHARMACY_INITIATED',
            assignedTo: null,
            startedAt: at,
            internalInvestigationNotes: current[pharmacyId]?.review?.internalInvestigationNotes ?? [],
          },
        },
      }))
      setSuspensionHistory((current) =>
        appendHistory(
          current,
          pharmacyId,
          timelineEntry('pharmacy_request_submitted', 'Pharmacy submitted reactivation request', ownerName, true, at),
        ),
      )
      toast.success('Reactivation request submitted (mock)')
    },
    [reactivationRequests, suspendedEnrichments],
  )

  const approveReactivation = useCallback(
    async (pharmacyId, adminName) => {
      const pharmacy = pharmacies.find((p) => p.id === pharmacyId)
      const enrichment = suspendedEnrichments[pharmacyId]
      const check = canApproveReactivation(pharmacy, enrichment, reactivationRequests)
      if (!check.ok) {
        toast.error(check.reason)
        return
      }
      try {
        await adminApi.reactivatePharmacy(pharmacyId, { reason: 'Reactivation approved by Super Admin' })
      } catch (error) {
        toast.error(error.message ?? 'Unable to reactivate pharmacy')
        return
      }
      const at = new Date().toISOString()
      const priorAccountStatus = pharmacy.accountStatus
      setPharmacies((current) =>
        updatePharmacy(current, pharmacyId, (row) => ({
          ...row,
          verificationStatus: 'ACTIVE',
          suspensionStatus: 'NOT_SUSPENDED',
          suspension: null,
          activityHistory: [
            activityEntry('reactivated', `Suspension removed by ${adminName}`, adminName),
            ...row.activityHistory,
          ],
        })),
      )
      setSuspendedEnrichments((current) => {
        const next = { ...current }
        delete next[pharmacyId]
        return next
      })
      setReactivationRequests((current) =>
        current.map((req) =>
          req.pharmacyId === pharmacyId && !['APPROVED', 'REJECTED'].includes(req.status)
            ? { ...req, status: 'APPROVED', reviewer: adminName, decisionAt: at }
            : req,
        ),
      )
      setSuspensionHistory((current) =>
        appendHistory(
          current,
          pharmacyId,
          timelineEntry(
            'reactivation_approved',
            `Reactivation approved — account status preserved as ${priorAccountStatus}`,
            adminName,
            true,
            at,
          ),
        ),
      )
      toast.success('Reactivation approved', {
        description:
          priorAccountStatus === 'INACTIVE'
            ? 'Account remains inactive until separately activated.'
            : undefined,
      })
    },
    [pharmacies, suspendedEnrichments, reactivationRequests],
  )

  const rejectReactivation = useCallback(
    (pharmacyId, requestId, category, detail, adminName) => {
      const at = new Date().toISOString()
      setReactivationRequests((current) =>
        current.map((req) =>
          req.id === requestId
            ? {
                ...req,
                status: 'REJECTED',
                reviewer: adminName,
                decisionAt: at,
                rejection: { category, detail, at, by: adminName },
              }
            : req,
        ),
      )
      setSuspendedEnrichments((current) => ({
        ...current,
        [pharmacyId]: {
          ...current[pharmacyId],
          review: { ...current[pharmacyId].review, status: 'RESOLVED' },
        },
      }))
      setSuspensionHistory((current) =>
        appendHistory(
          current,
          pharmacyId,
          timelineEntry('reactivation_rejected', detail, adminName, true, at),
        ),
      )
      toast.success('Reactivation rejected (mock)')
    },
    [],
  )

  const value = useMemo(
    () => ({
      loadState,
      pharmacies,
      suspendedEnrichments,
      reactivationRequests,
      suspensionHistory,
      ensureLoaded,
      reload,
      getPharmacyById,
      getPharmacyForUser,
      getEnrichment,
      getRequestsForPharmacy,
      getTimeline,
      getOpenReactivationRequest: (pharmacyId) => getOpenReactivationRequest(reactivationRequests, pharmacyId),
      activateAccount,
      deactivateAccount,
      suspendPharmacy,
      updatePharmacyDetails,
      startAdminReview,
      addInternalNote,
      requestAdditionalInfo,
      submitOwnerReactivationRequest,
      approveReactivation,
      rejectReactivation,
      canApproveReactivation: (pharmacyId) => {
        const pharmacy = pharmacies.find((p) => p.id === pharmacyId)
        return canApproveReactivation(pharmacy, suspendedEnrichments[pharmacyId], reactivationRequests)
      },
    }),
    [
      loadState,
      pharmacies,
      suspendedEnrichments,
      reactivationRequests,
      suspensionHistory,
      ensureLoaded,
      reload,
      getPharmacyById,
      getPharmacyForUser,
      getEnrichment,
      getRequestsForPharmacy,
      getTimeline,
      activateAccount,
      deactivateAccount,
      suspendPharmacy,
      updatePharmacyDetails,
      startAdminReview,
      addInternalNote,
      requestAdditionalInfo,
      submitOwnerReactivationRequest,
      approveReactivation,
      rejectReactivation,
    ],
  )

  return <ApprovedPharmaciesContext.Provider value={value}>{children}</ApprovedPharmaciesContext.Provider>
}

export function useApprovedPharmacies() {
  const context = useContext(ApprovedPharmaciesContext)
  if (!context) throw new Error('useApprovedPharmacies must be used within ApprovedPharmaciesProvider')
  return context
}
