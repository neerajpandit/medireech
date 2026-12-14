import { buildInitialApprovedPharmacies } from './approvedPharmacies.mock'
import { initialReactivationRequests } from './reactivationRequests.mock'
import { initialSuspensionHistoryByPharmacy } from './suspensionHistory.mock'

/** Enrichment for suspended pharmacy admin views (links to approved pharmacy records by id). */
export const initialSuspendedEnrichments = {
  pharm_coastal: {
    suspensionCategory: 'PLATFORM_MISUSE',
    suspensionDetail: 'Repeated SLA violations on reservations and failure to confirm pending requests within platform limits.',
    effectiveDate: '2026-03-01T10:00:00.000Z',
    suspendedBy: 'Meera Iyer',
    internalNotes: [
      {
        id: 'in_cc_1',
        text: 'Three consecutive weekly SLA breach reports from operations.',
        author: 'Meera Iyer',
        at: '2026-03-01T10:15:00.000Z',
      },
    ],
    evidenceRefs: ['ops-sla-report-2026-02.pdf'],
    review: {
      id: 'rev_coastal_pending',
      status: 'PENDING_REVIEW',
      initiationType: null,
      assignedTo: null,
      startedAt: null,
      internalInvestigationNotes: [],
    },
  },
  pharm_peak: {
    suspensionCategory: 'REGULATORY_COMPLIANCE',
    suspensionDetail: 'Licence display and storage compliance audit flagged critical gaps.',
    effectiveDate: '2026-02-14T11:00:00.000Z',
    suspendedBy: 'Meera Iyer',
    internalNotes: [],
    evidenceRefs: ['compliance-audit-peak-2026.pdf'],
    review: {
      id: 'rev_peak_001',
      status: 'UNDER_REVIEW',
      initiationType: 'PHARMACY_INITIATED',
      assignedTo: 'Meera Iyer',
      startedAt: '2026-02-21T10:00:00.000Z',
      internalInvestigationNotes: [
        {
          id: 'inv_pk_1',
          text: 'Cross-checking owner remediation plan against audit findings.',
          author: 'Meera Iyer',
          at: '2026-02-22T08:00:00.000Z',
        },
      ],
    },
  },
  pharm_lumen: {
    suspensionCategory: 'INVALID_OR_EXPIRED_LICENCE',
    suspensionDetail: 'Drug licence on file expired; dispensing must pause until valid licence is verified.',
    effectiveDate: '2026-01-18T15:00:00.000Z',
    suspendedBy: 'Meera Iyer',
    internalNotes: [],
    evidenceRefs: [],
    review: {
      id: 'rev_lumen_001',
      status: 'ACTION_REQUIRED',
      initiationType: 'PHARMACY_INITIATED',
      assignedTo: 'Meera Iyer',
      startedAt: '2026-01-26T09:00:00.000Z',
      internalInvestigationNotes: [],
    },
  },
  pharm_bay: {
    suspensionCategory: 'SECURITY_CONCERN',
    suspensionDetail: 'Unusual login patterns and staff credential sharing reported on the platform.',
    effectiveDate: '2026-03-10T08:30:00.000Z',
    suspendedBy: 'Meera Iyer',
    internalNotes: [
      {
        id: 'in_by_1',
        text: 'Security review opened before owner request received.',
        author: 'Meera Iyer',
        at: '2026-03-12T14:05:00.000Z',
      },
    ],
    evidenceRefs: ['security-alert-bay-2026-03.txt'],
    review: {
      id: 'rev_bay_001',
      status: 'UNDER_REVIEW',
      initiationType: 'ADMIN_INITIATED',
      assignedTo: 'Meera Iyer',
      startedAt: '2026-03-12T14:00:00.000Z',
      internalInvestigationNotes: [
        {
          id: 'inv_by_1',
          text: 'Waiting for owner security attestation before decision.',
          author: 'Meera Iyer',
          at: '2026-03-13T09:00:00.000Z',
        },
      ],
    },
  },
  pharm_valley: {
    suspensionCategory: 'SUSPECTED_FRAUD',
    suspensionDetail: 'Mismatch between reservation fulfilment records and inventory movement triggered a fraud review.',
    effectiveDate: '2025-12-05T10:00:00.000Z',
    suspendedBy: 'Meera Iyer',
    internalNotes: [
      {
        id: 'in_vy_1',
        text: 'Fraud review closed with rejection; owner may reapply after 90 days in a future backend phase.',
        author: 'Meera Iyer',
        at: '2026-01-08T16:30:00.000Z',
      },
    ],
    evidenceRefs: ['fraud-review-valley-2025.pdf'],
    review: {
      id: 'rev_valley_001',
      status: 'RESOLVED',
      initiationType: 'PHARMACY_INITIATED',
      assignedTo: 'Meera Iyer',
      startedAt: '2025-12-22T10:00:00.000Z',
      internalInvestigationNotes: [],
    },
  },
}

export function buildSuspendedPharmacyRows(pharmacies) {
  return pharmacies
    .filter((pharmacy) => pharmacy.suspensionStatus === 'SUSPENDED')
    .map((pharmacy) => {
      const enrichment = initialSuspendedEnrichments[pharmacy.id]
      const requests = initialReactivationRequests.filter((req) => req.pharmacyId === pharmacy.id)
      return {
        ...pharmacy,
        enrichment: enrichment ?? null,
        activeRequest: requests.find((req) => !['APPROVED', 'REJECTED'].includes(req.status)) ?? null,
      }
    })
}

export function loadPharmacyPlatformBundle() {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        pharmacies: buildInitialApprovedPharmacies(),
        suspendedEnrichments: structuredClone(initialSuspendedEnrichments),
        reactivationRequests: structuredClone(initialReactivationRequests),
        suspensionHistory: structuredClone(initialSuspensionHistoryByPharmacy),
      })
    }, 400)
  })
}
