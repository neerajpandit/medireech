export const OPS_ADMIN_INVITATION_STATUS = {
  NOT_SENT: { label: 'Not sent', tone: 'neutral' },
  PENDING: { label: 'Pending', tone: 'pending' },
  ACCEPTED: { label: 'Accepted', tone: 'success' },
  EXPIRED: { label: 'Expired', tone: 'pending' },
  REVOKED: { label: 'Revoked', tone: 'error' },
}

export const OPS_ADMIN_INVITATION_TTL_MS = 24 * 60 * 60 * 1000
