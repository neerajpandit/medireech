export const APPLICATION_STATUS = {
  PENDING: { label: 'Pending review', tone: 'pending', kpiKey: 'pending' },
  ACTION_REQUIRED: { label: 'Action required', tone: 'pending', kpiKey: 'actionRequired' },
  ACTIVE: { label: 'Approved', tone: 'success', kpiKey: 'approved' },
  APPROVED: { label: 'Approved', tone: 'success', kpiKey: 'approved' },
  REJECTED: { label: 'Rejected', tone: 'error', kpiKey: 'rejected' },
}

export const APPLICATION_DOC_STATUS = {
  NOT_UPLOADED: { label: 'Not uploaded', tone: 'neutral' },
  PENDING_REVIEW: { label: 'Pending review', tone: 'pending' },
  VERIFIED: { label: 'Verified', tone: 'success' },
  ACTION_REQUIRED: { label: 'Action required', tone: 'pending' },
  REJECTED: { label: 'Rejected', tone: 'error' },
}

export const REJECTION_CATEGORIES = [
  { value: 'INVALID_LICENCE', label: 'Invalid Pharmacy Licence' },
  { value: 'INCOMPLETE_DOCS', label: 'Incomplete Documentation' },
  { value: 'INCORRECT_REGISTRATION', label: 'Incorrect Registration Details' },
  { value: 'VERIFICATION_FAILED', label: 'Verification Failed' },
  { value: 'OTHER', label: 'Other' },
]

export const MANDATORY_DOCUMENT_IDS = ['doc_drug_licence', 'doc_gst', 'doc_owner_id']
