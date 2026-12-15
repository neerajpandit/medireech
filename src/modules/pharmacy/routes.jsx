<<<<<<< HEAD
import { Navigate } from 'react-router-dom'
=======
import { Navigate, Outlet } from 'react-router-dom'
>>>>>>> origin/feature/frontend-integration
import { PlaceholderPage } from '../../components/layout/PlaceholderPage'
import { ROLES } from '../../constants/roles'
import { RoleGuard } from '../../routes/RoleGuard'
import { LazyPharmacyDashboard } from './pages/LazyPharmacyDashboard'
import { LazyPharmacyReservations } from './pages/LazyPharmacyReservations'
<<<<<<< HEAD
import { InventoryLayout } from './components/inventory/InventoryLayout'
import { LazyAddBatch } from './pages/LazyAddBatch'
import { LazyAddMedicine } from './pages/LazyAddMedicine'
=======
import { LazyOfflineSale } from './pages/LazyOfflineSale'
import { LazySaleHistory } from './pages/LazySaleHistory'
import { InventoryLayout } from './components/inventory/InventoryLayout'
import { LazyAddBatch } from './pages/LazyAddBatch'
import { LazyAddPurchaseLanding } from './pages/LazyAddPurchaseLanding'
import { LazyManualPurchaseEntry } from './pages/LazyManualPurchaseEntry'
import { LazyUploadPurchaseInvoice } from './pages/LazyUploadPurchaseInvoice'
>>>>>>> origin/feature/frontend-integration
import { LazyEditBatch } from './pages/LazyEditBatch'
import { LazyMedicineDetails } from './pages/LazyMedicineDetails'
import { LazyPharmacyInventory } from './pages/LazyPharmacyInventory'
import { LazyPharmacyStockMovements } from './pages/LazyPharmacyStockMovements'
import { LazyPharmacyReports } from './pages/LazyPharmacyReports'
import { SettingsLayout } from './components/settings/SettingsLayout'
import { LazyPharmacySettings } from './pages/LazyPharmacySettings'
import { LazyPharmacyReactivation } from './pages/LazyPharmacyReactivation'
import { PharmacySuggestionsLayout } from './components/medicineSuggestions/PharmacySuggestionsLayout'
import { LazyMyMedicineSuggestionsPage } from './pages/LazyMyMedicineSuggestionsPage'
import { LazySubmitMedicineSuggestionPage } from './pages/LazySubmitMedicineSuggestionPage'
import { LazyPharmacyMedicineSuggestionDetailsPage } from './pages/LazyPharmacyMedicineSuggestionDetailsPage'
import { CatalogueLayout } from './components/catalogue/CatalogueLayout'
import { LazyPharmacyCataloguePage } from './pages/LazyPharmacyCataloguePage'
<<<<<<< HEAD
=======
import { LazyPharmacySupplierDetail } from './pages/LazyPharmacySupplierDetail'
import { LazyPharmacySupplierNew, LazyPharmacySupplierEdit } from './pages/LazyPharmacySupplierForm'
import { LazyPharmacySuppliers } from './pages/LazyPharmacySuppliers'
import { LazySupplierPurchases } from './pages/LazySupplierPurchases'
>>>>>>> origin/feature/frontend-integration
import { LazyPharmacyProfilePage } from './pages/LazyPharmacyProfilePage'
import { LazyPharmacyStaffPage } from './pages/LazyPharmacyStaffPage'
import { LazyPharmacyNotificationsPage } from './pages/LazyPharmacyNotificationsPage'
import { PharmacyDomainLayout } from './components/PharmacyDomainLayout'

const pharmacyRouteChildren = [
  { id: 'pharmacy-index', index: true, element: <Navigate to="dashboard" replace /> },
  {
    id: 'pharmacy-dashboard',
    path: 'dashboard',
    handle: {
      crumb: 'Dashboard',
      title: 'Dashboard',
      description: 'Today’s reservation queue and stock alerts.',
    },
    element: <LazyPharmacyDashboard />,
  },
  {
    id: 'pharmacy-reservations',
    path: 'reservations',
    handle: {
      crumb: 'Reservations',
      title: 'Reservations',
      description: 'Incoming and in-progress medicine reservations.',
    },
    element: <LazyPharmacyReservations />,
  },
  {
<<<<<<< HEAD
=======
    id: 'pharmacy-counter-sale',
    path: 'counter-sale',
    handle: {
      crumb: 'Counter sale',
      title: 'Counter sale',
      description: 'Offline walk-in billing with patient details and automatic stock deduction.',
    },
    element: <LazyOfflineSale />,
  },
  {
    id: 'pharmacy-sale-history',
    path: 'sale-history',
    handle: {
      crumb: 'Sale history',
      title: 'Sale history',
      description: 'Browse and reprint past counter sale bills.',
    },
    element: <LazySaleHistory />,
  },
  {
>>>>>>> origin/feature/frontend-integration
    id: 'pharmacy-inventory',
    path: 'inventory',
    element: <InventoryLayout />,
    handle: { crumb: 'Inventory' },
    children: [
      {
        id: 'pharmacy-inventory-index',
        index: true,
        handle: {
          title: 'Inventory Management',
          description: 'Manage medicines, batches, stock levels and expiry dates.',
        },
        element: <LazyPharmacyInventory />,
      },
      {
        id: 'pharmacy-inventory-movements',
        path: 'movements',
        handle: {
          title: 'Stock movements',
          description: 'Append-only ledger of pharmacy inventory quantity changes.',
        },
        element: <LazyPharmacyStockMovements />,
      },
      {
        id: 'pharmacy-inventory-add',
        path: 'add',
<<<<<<< HEAD
        handle: { crumb: 'Add medicine', title: 'Add medicine', description: 'Add a catalogue medicine to inventory.' },
        element: <LazyAddMedicine />,
=======
        element: <Outlet />,
        handle: { crumb: 'Add medicine' },
        children: [
          {
            id: 'pharmacy-inventory-add-landing',
            index: true,
            handle: {
              title: 'Add purchased medicines',
              description: 'Add medicines manually or upload a purchase invoice.',
            },
            element: <LazyAddPurchaseLanding />,
          },
          {
            id: 'pharmacy-inventory-add-manual',
            path: 'manual',
            handle: {
              crumb: 'Manual entry',
              title: 'Add purchased medicines',
              description: 'Invoice-style purchase entry with multiple medicine lines.',
            },
            element: <LazyManualPurchaseEntry />,
          },
          {
            id: 'pharmacy-inventory-add-upload',
            path: 'upload',
            handle: {
              crumb: 'Upload invoice',
              title: 'Upload purchase bill',
              description: 'Upload supplier invoice for automated extraction.',
            },
            element: <LazyUploadPurchaseInvoice />,
          },
        ],
>>>>>>> origin/feature/frontend-integration
      },
      {
        id: 'pharmacy-inventory-medicine',
        path: ':medicineId',
        handle: { crumb: 'Medicine details' },
        element: <LazyMedicineDetails />,
      },
      {
        id: 'pharmacy-inventory-add-batch',
        path: ':medicineId/batches/add',
        handle: { crumb: 'Add batch', title: 'Add batch' },
        element: <LazyAddBatch />,
      },
      {
        id: 'pharmacy-inventory-edit-batch',
        path: ':medicineId/batches/:batchId/edit',
        handle: { crumb: 'Edit batch', title: 'Edit batch' },
        element: <LazyEditBatch />,
      },
    ],
  },
  {
    id: 'pharmacy-medicine-suggestions',
    path: 'medicine-suggestions',
    element: (
      <RoleGuard allow={[ROLES.PHARMACY_OWNER]}>
        <PharmacySuggestionsLayout />
      </RoleGuard>
    ),
    handle: { crumb: 'Medicine Suggestions' },
    children: [
      {
        id: 'pharmacy-medicine-suggestions-list',
        index: true,
        handle: {
          title: 'Medicine suggestions',
          description: 'Submit and track suggestions for medicines missing from the central catalogue.',
        },
        element: <LazyMyMedicineSuggestionsPage />,
      },
      {
        id: 'pharmacy-medicine-suggestions-new',
        path: 'new',
        handle: { crumb: 'Submit suggestion', title: 'Submit suggestion' },
        element: <LazySubmitMedicineSuggestionPage />,
      },
      {
        id: 'pharmacy-medicine-suggestion-detail',
        path: ':suggestionId',
        handle: { crumb: 'Suggestion details', title: 'Suggestion details' },
        element: <LazyPharmacyMedicineSuggestionDetailsPage />,
      },
    ],
  },
  {
<<<<<<< HEAD
=======
    id: 'pharmacy-suppliers',
    path: 'suppliers',
    handle: {
      crumb: 'Suppliers',
      title: 'Suppliers',
      description: 'Wholesale and distributor contacts for purchase entry.',
    },
    children: [
      {
        id: 'pharmacy-suppliers-list',
        index: true,
        element: <LazyPharmacySuppliers />,
      },
      {
        id: 'pharmacy-suppliers-new',
        path: 'new',
        handle: { crumb: 'Add supplier', title: 'Add supplier' },
        element: <LazyPharmacySupplierNew />,
      },
      {
        id: 'pharmacy-supplier-purchases',
        path: 'purchases',
        handle: {
          crumb: 'Purchase history',
          title: 'Supplier purchase history',
          description: 'Goods received from suppliers — for returns and audit.',
        },
        element: <LazySupplierPurchases />,
      },
      {
        id: 'pharmacy-supplier-detail',
        path: ':supplierId',
        handle: { crumb: 'Supplier details', title: 'Supplier details' },
        element: <LazyPharmacySupplierDetail />,
      },
      {
        id: 'pharmacy-supplier-edit',
        path: ':supplierId/edit',
        handle: { crumb: 'Edit supplier', title: 'Edit supplier' },
        element: <LazyPharmacySupplierEdit />,
      },
    ],
  },
  {
>>>>>>> origin/feature/frontend-integration
    id: 'pharmacy-catalogue',
    path: 'catalogue',
    element: <CatalogueLayout />,
    handle: {
      crumb: 'Catalogue',
      title: 'Catalogue',
<<<<<<< HEAD
      description: 'Browse the official MediReech medicine catalogue.',
=======
      description: 'Browse the official MediReach medicine catalogue.',
>>>>>>> origin/feature/frontend-integration
    },
    children: [{ id: 'pharmacy-catalogue-index', index: true, element: <LazyPharmacyCataloguePage /> }],
  },
  {
    id: 'pharmacy-profile',
    path: 'profile',
    element: <SettingsLayout />,
    handle: {
      crumb: 'Profile',
      title: 'Profile',
      description: 'Pharmacy profile and licence details.',
    },
    children: [{ id: 'pharmacy-profile-index', index: true, element: <LazyPharmacyProfilePage /> }],
  },
  {
    id: 'pharmacy-staff',
    path: 'staff',
    handle: {
      crumb: 'Staff',
      title: 'Staff',
      description: 'People who can operate this pharmacy.',
    },
    element: (
      <RoleGuard allow={[ROLES.PHARMACY_OWNER]}>
        <SettingsLayout />
      </RoleGuard>
    ),
    children: [{ id: 'pharmacy-staff-index', index: true, element: <LazyPharmacyStaffPage /> }],
  },
  {
    id: 'pharmacy-reports',
    path: 'reports',
    handle: {
      crumb: 'Reports',
      title: 'Reports & Analytics',
      description: 'Track reservation performance, medicine demand and inventory health.',
    },
    element: <LazyPharmacyReports />,
  },
  {
    id: 'pharmacy-notifications',
    path: 'notifications',
    handle: {
      crumb: 'Notifications',
      title: 'Notifications',
      description: 'Alerts for this pharmacy.',
    },
    element: <LazyPharmacyNotificationsPage />,
  },
  {
    id: 'pharmacy-reactivation',
    path: 'reactivation',
    handle: {
      crumb: 'Reactivation',
      title: 'Suspended account',
      description: 'Review suspension details and submit a reactivation request.',
    },
    element: <LazyPharmacyReactivation />,
  },
  {
    id: 'pharmacy-settings',
    path: 'settings',
    element: (
      <RoleGuard allow={[ROLES.PHARMACY_OWNER]}>
        <SettingsLayout />
      </RoleGuard>
    ),
    handle: {
      crumb: 'Settings',
      title: 'Settings',
      description: 'Pharmacy profile, staff, and preferences.',
    },
    children: [{ index: true, element: <LazyPharmacySettings /> }],
  },
  {
    id: 'pharmacy-unknown',
    path: '*',
    handle: { crumb: 'Not found', title: 'Not found', description: 'This page is not part of the pharmacy dashboard.' },
    element: <PlaceholderPage />,
  },
]

export const pharmacyRoutes = [
  {
    id: 'pharmacy-domain',
    element: <PharmacyDomainLayout />,
    children: pharmacyRouteChildren,
  },
]
