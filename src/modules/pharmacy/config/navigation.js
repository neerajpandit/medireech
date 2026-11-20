import {
  BarChart3,
  Bell,
  ClipboardList,
  LayoutDashboard,
  Library,
  Package,
  Settings,
  UserRound,
  Users,
  CalendarClock,
} from 'lucide-react'
import { ROLES } from '../../../constants/roles'
import { routePaths } from '../../../routes/routePaths'

const pharmacy = routePaths.pharmacy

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
