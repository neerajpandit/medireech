export function mapAuthUser(user) {
  if (!user) return null

  return {
    id: user.id,
    name: user.fullName,
    fullName: user.fullName,
    username: user.username ?? null,
    email: user.email ?? null,
    mobileNumber: user.mobileNumber ?? null,
    role: user.role,
    accountStatus: user.accountStatus,
    pharmacyName: null,
<<<<<<< HEAD
=======
    staffDesignation: user.staffDesignation ?? null,
    staffPermissions: user.staffPermissions ?? null,
    pharmacyId: user.pharmacyId ?? null,
>>>>>>> origin/feature/frontend-integration
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function toLoginPayload(identifier, password) {
  const value = String(identifier).trim().toLowerCase()

  if (EMAIL_PATTERN.test(value)) {
    return { email: value, password }
  }

  return { username: value, password }
}
