export const INVESTIGATION_STATUS = {
  NONE: 'NONE',
  FLAGGED: 'FLAGGED',
  ESCALATED: 'ESCALATED',
  RESOLVED: 'RESOLVED',
}

export const INVESTIGATION_STATUS_LABELS = {
  NONE: 'None',
  FLAGGED: 'Flagged',
  ESCALATED: 'Escalated',
  RESOLVED: 'Resolved',
}

export const ISSUE_CATEGORY = {
  SLA_DELAY: 'SLA_DELAY',
  PHARMACY_RESPONSE_ISSUE: 'PHARMACY_RESPONSE_ISSUE',
  CUSTOMER_COMPLAINT: 'CUSTOMER_COMPLAINT',
  DATA_INCONSISTENCY: 'DATA_INCONSISTENCY',
  SYSTEM_PROCESSING_ISSUE: 'SYSTEM_PROCESSING_ISSUE',
  SUSPECTED_ABUSE: 'SUSPECTED_ABUSE',
  OTHER: 'OTHER',
}

export const ISSUE_CATEGORY_LABELS = {
  SLA_DELAY: 'SLA delay',
  PHARMACY_RESPONSE_ISSUE: 'Pharmacy response issue',
  CUSTOMER_COMPLAINT: 'Customer complaint',
  DATA_INCONSISTENCY: 'Data inconsistency',
  SYSTEM_PROCESSING_ISSUE: 'System processing issue',
  SUSPECTED_ABUSE: 'Suspected abuse',
  OTHER: 'Other',
}

export const ISSUE_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
}

export const ISSUE_PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
}

export function isOpenInvestigationStatus(status) {
  return status === 'FLAGGED' || status === 'ESCALATED'
}
