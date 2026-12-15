export function loadPlatformSettings() {
  return Promise.resolve(
    structuredClone({
      general: {
<<<<<<< HEAD
        platformName: 'MediReech',
=======
        platformName: 'MediReach',
>>>>>>> origin/feature/frontend-integration
        supportEmail: 'support@medireech.example',
        supportPhone: '+91 1800-000-000',
        defaultCountry: 'India',
        defaultCurrency: 'INR',
        defaultLanguage: 'English',
        timezone: 'Asia/Kolkata',
      },
      reservation: {
        pharmacyResponseSlaMinutes: 15,
        expiryProcessingNote: 'Pending reservations expire via backend job (mock label).',
        customerCancellationEnabled: true,
        pickupWorkflowEnabled: true,
      },
      customer: {
        registrationEnabled: true,
        otpLoginEnabled: true,
        guestSearchEnabled: true,
        supportContactVisible: true,
      },
      pharmacy: {
        registrationEnabled: true,
        applicationReviewRequired: true,
        ownerInvitationRequired: true,
        medicineSuggestionsEnabled: true,
        reservationNotificationsEnabled: true,
      },
      notifications: {
        emailEnabled: true,
        smsEnabled: false,
        whatsappEnabled: false,
        inAppEnabled: true,
      },
      security: {
        mfaRequiredSuperAdmin: false,
        sessionTimeoutMinutes: 60,
        loginAlertsEnabled: true,
        auditRetentionDays: 365,
      },
      maintenance: {
        maintenanceMode: false,
<<<<<<< HEAD
        maintenanceMessage: 'MediReech is undergoing scheduled maintenance.',
=======
        maintenanceMessage: 'MediReach is undergoing scheduled maintenance.',
>>>>>>> origin/feature/frontend-integration
        featureFlags: {
          customerApp: true,
          pharmacyPortal: true,
          reservations: true,
        },
      },
      updatedAt: '2026-10-01T10:00:00Z',
      updatedBy: 'Meera Iyer',
    }),
  )
}
