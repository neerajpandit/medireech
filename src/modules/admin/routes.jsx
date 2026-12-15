import { Navigate } from 'react-router-dom'
import { PlaceholderPage } from '../../components/layout/PlaceholderPage'
import { ROLES } from '../../constants/roles'
import { RoleGuard } from '../../routes/RoleGuard'
import { ApplicationsLayout } from './components/applications/ApplicationsLayout'
import { ApprovedPharmaciesLayout } from './components/approved/ApprovedPharmaciesLayout'
import { LazyAdminDashboard } from './pages/LazyAdminDashboard'
import { LazyApprovedPharmaciesList } from './pages/LazyApprovedPharmaciesList'
import { LazyApprovedPharmacyDetail } from './pages/LazyApprovedPharmacyDetail'
import { LazyApprovedPharmacyEdit } from './pages/LazyApprovedPharmacyEdit'
import { LazyPharmacyApplicationDetail } from './pages/LazyPharmacyApplicationDetail'
import { LazyPharmacyApplicationsList } from './pages/LazyPharmacyApplicationsList'
import { SuspendedPharmaciesLayout } from './components/suspended/SuspendedPharmaciesLayout'
import { LazySuspendedPharmaciesList } from './pages/LazySuspendedPharmaciesList'
import { LazySuspendedPharmacyDetail } from './pages/LazySuspendedPharmacyDetail'
import { LazySuspendedPharmacyReview } from './pages/LazySuspendedPharmacyReview'
import { PharmacyOwnersLayout } from './components/owners/PharmacyOwnersLayout'
import { LazyPharmacyOwnersList } from './pages/LazyPharmacyOwnersList'
import { LazyPharmacyOwnerDetail } from './pages/LazyPharmacyOwnerDetail'
import { LazyCreateOwnerInvitation } from './pages/LazyCreateOwnerInvitation'
import { CustomersLayout } from './components/customers/CustomersLayout'
import { LazyCustomersPage } from './pages/LazyCustomersPage'
import { LazyCustomerDetailsPage } from './pages/LazyCustomerDetailsPage'
import { MedicinesLayout } from './components/medicines/MedicinesLayout'
import { MedicineSuggestionsLayout } from './components/medicines/MedicineSuggestionsLayout'
import { LazyMedicinesPage } from './pages/LazyMedicinesPage'
import { LazyMedicineDetailsPage } from './pages/LazyMedicineDetailsPage'
import { LazyMedicineFormPage } from './pages/LazyMedicineFormPage'
import { LazyMedicineSuggestionsPage } from './pages/LazyMedicineSuggestionsPage'
import { LazyMedicineSuggestionDetailsPage } from './pages/LazyMedicineSuggestionDetailsPage'
import { PlatformReservationsLayout } from './components/reservations/PlatformReservationsLayout'
import { LazyPlatformReservationsPage } from './pages/LazyPlatformReservationsPage'
import { LazyPlatformReservationDetailsPage } from './pages/LazyPlatformReservationDetailsPage'
import { SupportLayout } from './components/support/SupportLayout'
import { LazySupportTicketDetailsPage, LazySupportTicketsPage } from './pages/LazySupportPages'
import { ServiceAreasLayout } from './components/serviceAreas/ServiceAreasLayout'
import {
  LazyServiceAreaDetailPage,
  LazyServiceAreaFormPage,
  LazyServiceAreasPage,
} from './pages/LazyServiceAreaPages'
import { AdminManagementLayout } from './components/adminManagement/AdminManagementLayout'
import {
  LazyAdminManagementPage,
  LazyAdminUserDetailPage,
  LazyAuditLogDetailPage,
  LazyAuditLogsPage,
  LazyAdminNotificationsPage,
  LazyCreateOpsAdminPage,
  LazyPlatformAnalyticsPage,
  LazyPlatformSettingsPage,
} from './pages/LazyAdminExtendedPages'

export const adminRoutes = [
  { id: 'admin-index', index: true, element: <Navigate to="dashboard" replace /> },
  {
    id: 'admin-dashboard',
    path: 'dashboard',
    handle: {
      crumb: 'Dashboard',
      title: 'Dashboard',
      description: 'Platform totals and recent pharmacy applications.',
    },
    element: <LazyAdminDashboard />,
  },
  {
    id: 'admin-pharmacy-applications',
    path: 'pharmacy-applications',
    element: <ApplicationsLayout />,
    handle: { crumb: 'Pharmacy Applications' },
    children: [
      {
        id: 'admin-pharmacy-applications-list',
        index: true,
        handle: {
          crumb: 'Pharmacy Applications',
          title: 'Pharmacy Applications',
          description: 'Review pharmacy registration applications and verify submitted documents.',
        },
        element: <LazyPharmacyApplicationsList />,
      },
      {
        id: 'admin-pharmacy-application-detail',
        path: ':applicationId',
        handle: {
          crumb: 'Application details',
          title: 'Application details',
          description: 'Review pharmacy, owner, documents, and verification history.',
        },
        element: <LazyPharmacyApplicationDetail />,
      },
    ],
  },
  {
    id: 'admin-suspended-pharmacies',
    path: 'suspended-pharmacies',
    element: <SuspendedPharmaciesLayout />,
    handle: { crumb: 'Suspended Pharmacies' },
    children: [
      {
        id: 'admin-suspended-pharmacies-list',
        index: true,
        handle: {
          crumb: 'Suspended Pharmacies',
          title: 'Suspended Pharmacies',
          description:
            'Review suspended pharmacies, investigate compliance issues and manage reactivation requests.',
        },
        element: <LazySuspendedPharmaciesList />,
      },
      {
        id: 'admin-suspended-pharmacy-review',
        path: ':pharmacyId/review/:reviewId',
        handle: { crumb: 'Review case', title: 'Reactivation review' },
        element: <LazySuspendedPharmacyReview />,
      },
      {
        id: 'admin-suspended-pharmacy-detail',
        path: ':pharmacyId',
        handle: { crumb: 'Suspended pharmacy', title: 'Suspended pharmacy details' },
        element: <LazySuspendedPharmacyDetail />,
      },
    ],
  },
  {
    id: 'admin-pharmacy-owners',
    path: 'pharmacy-owners',
    element: <PharmacyOwnersLayout />,
    handle: { crumb: 'Pharmacy Owner Accounts' },
    children: [
      {
        id: 'admin-pharmacy-owners-list',
        index: true,
        handle: {
          crumb: 'Pharmacy Owner Accounts',
          title: 'Pharmacy Owner Accounts',
<<<<<<< HEAD
          description: 'Create and manage primary owner accounts for approved MediReech pharmacies.',
=======
          description: 'Create and manage primary owner accounts for approved MediReach pharmacies.',
>>>>>>> origin/feature/frontend-integration
        },
        element: <LazyPharmacyOwnersList />,
      },
      {
        id: 'admin-pharmacy-owners-create',
        path: 'new',
        handle: { crumb: 'Create invitation', title: 'Create owner invitation' },
        element: (
          <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
            <LazyCreateOwnerInvitation />
          </RoleGuard>
        ),
      },
      {
        id: 'admin-pharmacy-owner-detail',
        path: ':ownerId',
        handle: { crumb: 'Owner details', title: 'Owner account details' },
        element: <LazyPharmacyOwnerDetail />,
      },
    ],
  },
  {
    id: 'admin-pharmacies',
    path: 'pharmacies',
    element: <ApprovedPharmaciesLayout />,
    handle: { crumb: 'Pharmacies' },
    children: [
      {
        id: 'admin-pharmacies-index',
        index: true,
        handle: {
          crumb: 'Approved Pharmacies',
          title: 'Approved Pharmacies',
<<<<<<< HEAD
          description: 'Manage verified pharmacies registered on the MediReech platform.',
=======
          description: 'Manage verified pharmacies registered on the MediReach platform.',
>>>>>>> origin/feature/frontend-integration
        },
        element: <LazyApprovedPharmaciesList />,
      },
      {
        id: 'admin-applications',
        path: 'applications',
        element: <Navigate to="/admin/pharmacy-applications" replace />,
      },
      {
        id: 'admin-approved',
        path: 'approved',
        element: <Navigate to="/admin/pharmacies" replace />,
      },
      {
        id: 'admin-suspended',
        path: 'suspended',
        element: <Navigate to="/admin/suspended-pharmacies" replace />,
      },
      {
        id: 'admin-pharmacy-edit',
        path: ':pharmacyId/edit',
        handle: { crumb: 'Edit pharmacy', title: 'Edit pharmacy' },
        element: (
          <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
            <LazyApprovedPharmacyEdit />
          </RoleGuard>
        ),
      },
      {
        id: 'admin-pharmacy-detail',
        path: ':pharmacyId',
        handle: {
          crumb: 'Pharmacy details',
          title: 'Pharmacy details',
          description: 'Verified pharmacy profile, documents, and activity.',
        },
        element: <LazyApprovedPharmacyDetail />,
      },
    ],
  },
  {
    id: 'admin-customers',
    path: 'customers',
    element: <CustomersLayout />,
    handle: { crumb: 'Customers' },
    children: [
      {
        id: 'admin-customers-list',
        index: true,
        handle: {
          crumb: 'Customers',
          title: 'Customers',
          description: 'Review customer accounts, reservation activity and account status.',
        },
        element: <LazyCustomersPage />,
      },
      {
        id: 'admin-customer-detail',
        path: ':customerId',
        handle: { crumb: 'Customer details', title: 'Customer details' },
        element: <LazyCustomerDetailsPage />,
      },
    ],
  },
  {
    id: 'admin-medicines',
    path: 'medicines',
    element: <MedicinesLayout />,
    handle: { crumb: 'Medicine Catalogue' },
    children: [
      {
        id: 'admin-medicines-list',
        index: true,
        handle: {
          crumb: 'Medicine Catalogue',
          title: 'Medicine Catalogue',
          description: 'Manage the official central medicine catalogue for inventory and customer search.',
        },
        element: <LazyMedicinesPage />,
      },
      {
        id: 'admin-medicines-new',
        path: 'new',
        handle: { crumb: 'Add medicine', title: 'Add medicine' },
        element: (
          <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
            <LazyMedicineFormPage mode="create" />
          </RoleGuard>
        ),
      },
      {
        id: 'admin-medicine-detail',
        path: ':medicineId',
        handle: { crumb: 'Medicine details', title: 'Medicine details' },
        element: <LazyMedicineDetailsPage />,
      },
      {
        id: 'admin-medicine-edit',
        path: ':medicineId/edit',
        handle: { crumb: 'Edit medicine', title: 'Edit medicine' },
        element: (
          <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
            <LazyMedicineFormPage mode="edit" />
          </RoleGuard>
        ),
      },
    ],
  },
  {
    id: 'admin-medicine-suggestions',
    path: 'medicine-suggestions',
    element: <MedicineSuggestionsLayout />,
    handle: { crumb: 'Medicine Suggestions' },
    children: [
      {
        id: 'admin-medicine-suggestions-list',
        index: true,
        handle: {
          crumb: 'Medicine Suggestions',
          title: 'Medicine Suggestions',
          description: 'Review pharmacy suggestions for medicines missing from the official catalogue.',
        },
        element: <LazyMedicineSuggestionsPage />,
      },
      {
        id: 'admin-medicine-suggestion-detail',
        path: ':suggestionId',
        handle: { crumb: 'Suggestion review', title: 'Suggestion review' },
        element: <LazyMedicineSuggestionDetailsPage />,
      },
    ],
  },
  {
    id: 'admin-reservations',
    path: 'reservations',
    element: <PlatformReservationsLayout />,
    handle: { crumb: 'Platform Reservations' },
    children: [
      {
        id: 'admin-reservations-list',
        index: true,
        handle: {
          crumb: 'Platform Reservations',
          title: 'Platform Reservations',
          description: 'Monitor reservations across pharmacies with controlled investigation tools.',
        },
        element: <LazyPlatformReservationsPage />,
      },
      {
        id: 'admin-reservation-detail',
        path: ':reservationId',
        handle: { crumb: 'Reservation details', title: 'Reservation details' },
        element: <LazyPlatformReservationDetailsPage />,
      },
    ],
  },
  {
    id: 'admin-support',
    path: 'support',
    element: <SupportLayout />,
    handle: { crumb: 'Support & Complaints' },
    children: [
      {
        id: 'admin-support-list',
        index: true,
        handle: {
          crumb: 'Support & Complaints',
          title: 'Support & Complaints',
          description: 'Customer and pharmacy support tickets (independent from reservation investigations).',
        },
        element: <LazySupportTicketsPage />,
      },
      {
        id: 'admin-support-detail',
        path: ':ticketId',
        handle: { crumb: 'Ticket details', title: 'Support ticket' },
        element: <LazySupportTicketDetailsPage />,
      },
    ],
  },
  { id: 'admin-complaints-redirect', path: 'complaints', element: <Navigate to="/admin/support" replace /> },
  {
    id: 'admin-service-areas',
    path: 'service-areas',
    element: <ServiceAreasLayout />,
    handle: { crumb: 'Service Areas' },
    children: [
      {
        id: 'admin-service-areas-list',
        index: true,
        handle: {
          crumb: 'Service Areas',
          title: 'Service Areas',
          description: 'Manage geographic coverage and serviceable PIN codes across India.',
        },
        element: <LazyServiceAreasPage />,
      },
      {
        id: 'admin-service-area-new',
        path: 'new',
        handle: { crumb: 'Create service area', title: 'Create service area' },
        element: (
          <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
            <LazyServiceAreaFormPage mode="create" />
          </RoleGuard>
        ),
      },
      {
        id: 'admin-service-area-edit',
        path: ':areaId/edit',
        handle: { crumb: 'Edit service area', title: 'Edit service area' },
        element: (
          <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
            <LazyServiceAreaFormPage mode="edit" />
          </RoleGuard>
        ),
      },
      {
        id: 'admin-service-area-detail',
        path: ':areaId',
        handle: { crumb: 'Service area details', title: 'Service area details' },
        element: <LazyServiceAreaDetailPage />,
      },
    ],
  },
  {
    id: 'admin-management',
    path: 'admin-management',
    element: (
      <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
        <AdminManagementLayout />
      </RoleGuard>
    ),
    handle: { crumb: 'Admin Management' },
    children: [
      {
        id: 'admin-management-list',
        index: true,
        handle: {
          crumb: 'Admin Management',
          title: 'Admin Management',
          description: 'Provision and manage Operations Admin accounts.',
        },
        element: <LazyAdminManagementPage />,
      },
      {
        id: 'admin-management-new',
        path: 'new',
        handle: { crumb: 'Invite Operations Admin', title: 'Invite Operations Admin' },
        element: <LazyCreateOpsAdminPage />,
      },
      {
        id: 'admin-management-detail',
        path: ':adminId',
        handle: { crumb: 'Admin details', title: 'Admin account' },
        element: <LazyAdminUserDetailPage />,
      },
    ],
  },
  { id: 'admin-users-redirect', path: 'admin-users', element: <Navigate to="/admin/admin-management" replace /> },
  {
    id: 'admin-audit',
    path: 'audit-logs',
    handle: { crumb: 'Audit Logs', title: 'Audit Logs', description: 'Append-only sensitive action history.' },
    element: (
      <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
        <LazyAuditLogsPage />
      </RoleGuard>
    ),
  },
  {
    id: 'admin-audit-detail',
    path: 'audit-logs/:logId',
    handle: { crumb: 'Audit record', title: 'Audit record' },
    element: (
      <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
        <LazyAuditLogDetailPage />
      </RoleGuard>
    ),
  },
  {
    id: 'admin-platform-settings',
    path: 'platform-settings',
    handle: { crumb: 'Platform Settings', title: 'Platform Settings', description: 'Global platform configuration.' },
    element: (
      <RoleGuard allow={[ROLES.SUPER_ADMIN]}>
        <LazyPlatformSettingsPage />
      </RoleGuard>
    ),
  },
  {
    id: 'admin-platform-analytics',
    path: 'platform-analytics',
    handle: { crumb: 'Platform Analytics', title: 'Platform Analytics', description: 'Cross-module performance metrics.' },
    element: <LazyPlatformAnalyticsPage />,
  },
  { id: 'admin-reports-redirect', path: 'reports', element: <Navigate to="/admin/platform-analytics" replace /> },
  { id: 'admin-settings-redirect', path: 'settings', element: <Navigate to="/admin/platform-settings" replace /> },
  {
    id: 'admin-notifications',
    path: 'notifications',
    handle: { crumb: 'Notifications', title: 'Notifications', description: 'Platform notification log.' },
    element: <LazyAdminNotificationsPage />,
  },
  {
    id: 'admin-unknown',
    path: '*',
    handle: { crumb: 'Not found', title: 'Not found', description: 'This page is not part of the admin dashboard.' },
    element: <PlaceholderPage />,
  },
]
