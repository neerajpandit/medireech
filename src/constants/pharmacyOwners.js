export const OWNER_INVITATION_STATUS = {
  NOT_SENT: { label: 'Not sent', tone: 'neutral' },
  PENDING: { label: 'Pending', tone: 'pending' },
  ACCEPTED: { label: 'Accepted', tone: 'success' },
  EXPIRED: { label: 'Expired', tone: 'pending' },
  REVOKED: { label: 'Revoked', tone: 'error' },
}

export const OWNER_ACCOUNT_STATUS = {
  NOT_CREATED: { label: 'Not created', tone: 'neutral' },
  INVITED: { label: 'Invited', tone: 'info' },
  ACTIVE: { label: 'Active', tone: 'success' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
}

export const OWNER_INVITATION_TTL_MS = 24 * 60 * 60 * 1000

export const OWNER_SETUP_METHOD = {
  TEMPORARY_PASSWORD: 'TEMPORARY_PASSWORD',
  PASSWORD_SETUP_INVITATION: 'PASSWORD_SETUP_INVITATION',
}

export const OWNER_SETUP_METHOD_LABELS = {
  TEMPORARY_PASSWORD: 'Generate temporary password',
  PASSWORD_SETUP_INVITATION: 'Send password setup invitation',
}

export const OWNER_CREDENTIAL_STATUS = {
  ACTIVE: { label: 'Active', tone: 'info' },
  EXPIRED: { label: 'Expired', tone: 'pending' },
  USED: { label: 'Used', tone: 'success' },
  REVOKED: { label: 'Revoked', tone: 'error' },
}
