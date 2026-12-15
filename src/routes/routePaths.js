import { ADMIN_ROLES, PHARMACY_ROLES } from '../constants/roles'

export const routePaths = {
  login: '/login',
  register: '/register',
  pharmacy: {
    root: '/pharmacy',
    dashboard: '/pharmacy/dashboard',
    reservations: '/pharmacy/reservations',
<<<<<<< HEAD
    inventory: '/pharmacy/inventory',
    inventoryMovements: '/pharmacy/inventory/movements',
    inventoryAdd: '/pharmacy/inventory/add',
=======
    counterSale: '/pharmacy/counter-sale',
    saleHistory: '/pharmacy/sale-history',
    inventory: '/pharmacy/inventory',
    inventoryMovements: '/pharmacy/inventory/movements',
    inventoryAdd: '/pharmacy/inventory/add',
    inventoryAddManual: '/pharmacy/inventory/add/manual',
    inventoryAddUpload: '/pharmacy/inventory/add/upload',
>>>>>>> origin/feature/frontend-integration
    medicineDetails: (medicineId) => `/pharmacy/inventory/${medicineId}`,
    addBatch: (medicineId) => `/pharmacy/inventory/${medicineId}/batches/add`,
    editBatch: (medicineId, batchId) => `/pharmacy/inventory/${medicineId}/batches/${batchId}/edit`,
    catalogue: '/pharmacy/catalogue',
    profile: '/pharmacy/profile',
    staff: '/pharmacy/staff',
<<<<<<< HEAD
=======
    suppliers: '/pharmacy/suppliers',
    supplierNew: '/pharmacy/suppliers/new',
    supplierDetail: (supplierId) => `/pharmacy/suppliers/${supplierId}`,
    supplierEdit: (supplierId) => `/pharmacy/suppliers/${supplierId}/edit`,
    supplierPurchases: '/pharmacy/suppliers/purchases',
>>>>>>> origin/feature/frontend-integration
    reports: '/pharmacy/reports',
    notifications: '/pharmacy/notifications',
    settings: '/pharmacy/settings',
    reactivation: '/pharmacy/reactivation',
    medicineSuggestions: '/pharmacy/medicine-suggestions',
    medicineSuggestionsNew: '/pharmacy/medicine-suggestions/new',
    medicineSuggestionDetail: (suggestionId) => `/pharmacy/medicine-suggestions/${suggestionId}`,
  },
  admin: {
    root: '/admin',
    dashboard: '/admin/dashboard',
    pharmacyApplications: '/admin/pharmacy-applications',
    pharmacyApplicationDetail: (applicationId) => `/admin/pharmacy-applications/${applicationId}`,
    applications: '/admin/pharmacy-applications',
    pharmacies: '/admin/pharmacies',
    pharmacyDetail: (pharmacyId) => `/admin/pharmacies/${pharmacyId}`,
    pharmacyEdit: (pharmacyId) => `/admin/pharmacies/${pharmacyId}/edit`,
    approved: '/admin/pharmacies',
    suspended: '/admin/suspended-pharmacies',
    suspendedPharmacies: '/admin/suspended-pharmacies',
    suspendedPharmacyDetail: (pharmacyId) => `/admin/suspended-pharmacies/${pharmacyId}`,
    suspendedPharmacyReview: (pharmacyId, reviewId) =>
      `/admin/suspended-pharmacies/${pharmacyId}/review/${reviewId}`,
    customers: '/admin/customers',
    customerDetail: (customerId) => `/admin/customers/${customerId}`,
    medicines: '/admin/medicines',
    medicineNew: '/admin/medicines/new',
    medicineDetail: (medicineId) => `/admin/medicines/${medicineId}`,
    medicineEdit: (medicineId) => `/admin/medicines/${medicineId}/edit`,
    medicineSuggestions: '/admin/medicine-suggestions',
    medicineSuggestionDetail: (suggestionId) => `/admin/medicine-suggestions/${suggestionId}`,
    reservations: '/admin/reservations',
    reservationDetail: (reservationId) => `/admin/reservations/${reservationId}`,
    support: '/admin/support',
    supportTicketDetail: (ticketId) => `/admin/support/${ticketId}`,
    complaints: '/admin/support',
    serviceAreas: '/admin/service-areas',
    serviceAreaNew: '/admin/service-areas/new',
    serviceAreaDetail: (areaId) => `/admin/service-areas/${areaId}`,
    serviceAreaEdit: (areaId) => `/admin/service-areas/${areaId}/edit`,
    adminManagement: '/admin/admin-management',
    adminManagementNew: '/admin/admin-management/new',
    adminManagementDetail: (adminId) => `/admin/admin-management/${adminId}`,
    adminManagementEdit: (adminId) => `/admin/admin-management/${adminId}/edit`,
    notifications: '/admin/notifications',
    adminUsers: '/admin/admin-management',
    auditLogs: '/admin/audit-logs',
    auditLogDetail: (logId) => `/admin/audit-logs/${logId}`,
    platformSettings: '/admin/platform-settings',
    platformAnalytics: '/admin/platform-analytics',
    reports: '/admin/platform-analytics',
    settings: '/admin/platform-settings',
    pharmacyOwners: '/admin/pharmacy-owners',
    pharmacyOwnerDetail: (ownerId) => `/admin/pharmacy-owners/${ownerId}`,
    pharmacyOwnersCreate: '/admin/pharmacy-owners/new',
  },
}

export function homePathForRole(role) {
  if (ADMIN_ROLES.includes(role)) return routePaths.admin.dashboard
  if (PHARMACY_ROLES.includes(role)) return routePaths.pharmacy.dashboard
  return routePaths.login
}
