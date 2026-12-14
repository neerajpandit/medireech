export const SUSPENSION_REASON_CATEGORIES = [
  { value: 'INVALID_OR_EXPIRED_LICENCE', label: 'Invalid or expired licence' },
  { value: 'REGULATORY_COMPLIANCE', label: 'Regulatory compliance' },
  { value: 'SUSPECTED_FRAUD', label: 'Suspected fraud' },
  { value: 'REPEATED_CUSTOMER_COMPLAINTS', label: 'Repeated customer complaints' },
  { value: 'PLATFORM_MISUSE', label: 'Platform misuse' },
  { value: 'INCORRECT_PHARMACY_INFORMATION', label: 'Incorrect pharmacy information' },
  { value: 'SECURITY_CONCERN', label: 'Security concern' },
  { value: 'OTHER', label: 'Other' },
]

export const REACTIVATION_REQUEST_STATUS = {
  SUBMITTED: { label: 'Submitted', tone: 'pending' },
  UNDER_REVIEW: { label: 'Under review', tone: 'info' },
  ACTION_REQUIRED: { label: 'Action required', tone: 'pending' },
  APPROVED: { label: 'Approved', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'error' },
}

export const REVIEW_INITIATION_TYPE = {
  PHARMACY_INITIATED: { label: 'Pharmacy initiated' },
  ADMIN_INITIATED: { label: 'Admin initiated' },
}

export const SUSPENSION_REVIEW_STATUS = {
  PENDING_REVIEW: { label: 'Pending review', tone: 'pending' },
  UNDER_REVIEW: { label: 'Under review', tone: 'info' },
  ACTION_REQUIRED: { label: 'Action required', tone: 'pending' },
  RESOLVED: { label: 'Resolved', tone: 'success' },
}

export const REACTIVATION_REJECTION_CATEGORIES = [
  { value: 'INSUFFICIENT_EVIDENCE', label: 'Insufficient evidence' },
  { value: 'COMPLIANCE_NOT_MET', label: 'Compliance not met' },
  { value: 'LICENCE_ISSUE', label: 'Licence issue remains' },
  { value: 'OTHER', label: 'Other' },
]
