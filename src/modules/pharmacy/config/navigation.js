import {
  BarChart3,
  Bell,
  ClipboardList,
  LayoutDashboard,
  Library,
<<<<<<< HEAD
  Package,
  Settings,
  UserRound,
  Users,
  CalendarClock,
=======
  ListTree,
  Package,
  PlusCircle,
  Settings,
  Truck,
  UserRound,
  Users,
  CalendarClock,
  Receipt,
  History,
>>>>>>> origin/feature/frontend-integration
} from 'lucide-react'
import { ROLES } from '../../../constants/roles'
import { routePaths } from '../../../routes/routePaths'

const pharmacy = routePaths.pharmacy

<<<<<<< HEAD
export const pharmacyNavigation = [
  {
    id: 'pharmacy-dashboard',
    label: 'Dashboard',
    to: pharmacy.dashboard,
    icon: LayoutDashboard,
  },
  {
    id: 'pharmacy-reservations',
    label: 'Reservations',
    to: pharmacy.reservations,
    icon: CalendarClock,
  },
  {
    id: 'pharmacy-inventory',
    label: 'Inventory',
    to: pharmacy.inventory,
    icon: Package,
  },
  {
    id: 'pharmacy-catalogue',
    label: 'Catalogue',
    to: pharmacy.catalogue,
    icon: Library,
  },
  {
    id: 'pharmacy-medicine-suggestions',
    label: 'Medicine Suggestions',
    to: pharmacy.medicineSuggestions,
    icon: ClipboardList,
    roles: [ROLES.PHARMACY_OWNER],
  },
  {
    id: 'pharmacy-profile',
    label: 'Profile',
    to: pharmacy.profile,
    icon: UserRound,
  },
  {
    id: 'pharmacy-staff',
    label: 'Staff',
    to: pharmacy.staff,
    icon: Users,
    roles: [ROLES.PHARMACY_OWNER],
  },
  {
    id: 'pharmacy-reports',
    label: 'Reports',
    to: pharmacy.reports,
    icon: BarChart3,
  },
  {
    id: 'pharmacy-notifications',
    label: 'Notifications',
    to: pharmacy.notifications,
    icon: Bell,
  },
  {
    id: 'pharmacy-settings',
    label: 'Settings',
    to: pharmacy.settings,
    icon: Settings,
    roles: [ROLES.PHARMACY_OWNER],
  },
]
=======
/**
 * Grouped pharmacy sidebar (Overview / Operations / Finance / System).
 * `filterNavigation` flattens or preserves sections via `sectionLabel`.
 */
export const pharmacyNavigation = [
  {
    id: 'pharmacy-nav-overview',
    sectionLabel: 'Overview',
    items: [
      {
        id: 'pharmacy-dashboard',
        label: 'Dashboard',
        to: pharmacy.dashboard,
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 'pharmacy-nav-operations',
    sectionLabel: 'Operations',
    items: [
      {
        id: 'pharmacy-reservations',
        label: 'Reservations',
        to: pharmacy.reservations,
        icon: CalendarClock,
      },
      {
        id: 'pharmacy-counter-sale',
        label: 'Counter sale',
        to: pharmacy.counterSale,
        icon: Receipt,
      },
      {
        id: 'pharmacy-sale-history',
        label: 'Sale history',
        to: pharmacy.saleHistory,
        icon: History,
      },
      {
        id: 'pharmacy-inventory',
        label: 'Inventory',
        to: pharmacy.inventory,
        icon: Package,
        end: false,
        children: [
          {
            id: 'pharmacy-inventory-items',
            label: 'Items',
            to: pharmacy.inventory,
            icon: Package,
            end: true,
          },
          {
            id: 'pharmacy-inventory-movements',
            label: 'Stock movements',
            to: pharmacy.inventoryMovements,
            icon: ListTree,
          },
          {
            id: 'pharmacy-inventory-add',
            label: 'Add medicine',
            to: pharmacy.inventoryAdd,
            icon: PlusCircle,
          },
        ],
      },
      {
        id: 'pharmacy-suppliers',
        label: 'Suppliers',
        to: pharmacy.suppliers,
        icon: Truck,
        end: false,
        children: [
          {
            id: 'pharmacy-suppliers-list',
            label: 'Directory',
            to: pharmacy.suppliers,
            icon: Truck,
            end: true,
          },
          {
            id: 'pharmacy-supplier-purchases',
            label: 'Purchase history',
            to: pharmacy.supplierPurchases,
            icon: History,
          },
        ],
      },
      {
        id: 'pharmacy-catalogue',
        label: 'Catalogue',
        to: pharmacy.catalogue,
        icon: Library,
      },
      {
        id: 'pharmacy-medicine-suggestions',
        label: 'Medicine suggestions',
        to: pharmacy.medicineSuggestions,
        icon: ClipboardList,
        roles: [ROLES.PHARMACY_OWNER],
      },
    ],
  },
  {
    id: 'pharmacy-nav-finance',
    sectionLabel: 'Finance',
    items: [
      {
        id: 'pharmacy-reports',
        label: 'Reports',
        to: pharmacy.reports,
        icon: BarChart3,
      },
    ],
  },
  {
    id: 'pharmacy-nav-system',
    sectionLabel: 'System',
    items: [
      {
        id: 'pharmacy-profile',
        label: 'Profile',
        to: pharmacy.profile,
        icon: UserRound,
      },
      {
        id: 'pharmacy-staff',
        label: 'Team',
        to: pharmacy.staff,
        icon: Users,
        roles: [ROLES.PHARMACY_OWNER],
      },
      {
        id: 'pharmacy-notifications',
        label: 'Notifications',
        to: pharmacy.notifications,
        icon: Bell,
      },
      {
        id: 'pharmacy-settings',
        label: 'Settings',
        to: pharmacy.settings,
        icon: Settings,
        roles: [ROLES.PHARMACY_OWNER],
      },
    ],
  },
]
>>>>>>> origin/feature/frontend-integration
