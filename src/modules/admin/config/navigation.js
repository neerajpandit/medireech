import {
  BadgeCheck,
  Ban,
  BarChart3,
  Building2,
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  MapPinned,
  MessageSquareWarning,
  Pill,
  ScrollText,
  Settings,
  Shield,
  UserCog,
  Users,
} from 'lucide-react'
import { ROLES } from '../../../constants/roles'
import { routePaths } from '../../../routes/routePaths'

const admin = routePaths.admin

export const adminNavigation = [
  { id: 'admin-dashboard', label: 'Dashboard', to: admin.dashboard, icon: LayoutDashboard },
  { id: 'admin-pharmacy-applications', label: 'Pharmacy Applications', to: admin.pharmacyApplications, icon: ClipboardList },
  { id: 'admin-approved-pharmacies', label: 'Approved Pharmacies', to: admin.pharmacies, icon: BadgeCheck },
  { id: 'admin-suspended-pharmacies', label: 'Suspended Pharmacies', to: admin.suspendedPharmacies, icon: Ban },
  { id: 'admin-pharmacy-owners', label: 'Pharmacy Owner Accounts', to: admin.pharmacyOwners, icon: UserCog },
  {
    id: 'admin-pharmacies',
    label: 'Pharmacies',
    to: admin.pharmacies,
    icon: Building2,
    children: [
      { id: 'admin-applications', label: 'Applications', to: admin.pharmacyApplications, icon: ClipboardList },
      { id: 'admin-approved', label: 'Approved', to: admin.pharmacies, icon: BadgeCheck },
      { id: 'admin-suspended', label: 'Suspended', to: admin.suspendedPharmacies, icon: Ban },
    ],
  },
  { id: 'admin-customers', label: 'Customers', to: admin.customers, icon: Users },
  { id: 'admin-medicines', label: 'Medicine Catalogue', to: admin.medicines, icon: Pill },
  { id: 'admin-medicine-suggestions', label: 'Medicine Suggestions', to: admin.medicineSuggestions, icon: ClipboardList },
  { id: 'admin-reservations', label: 'Platform Reservations', to: admin.reservations, icon: CalendarClock },
  { id: 'admin-support', label: 'Support & Complaints', to: admin.support, icon: MessageSquareWarning },
  { id: 'admin-service-areas', label: 'Service Areas', to: admin.serviceAreas, icon: MapPinned },
  {
    id: 'admin-management',
    label: 'Admin Management',
    to: admin.adminManagement,
    icon: Shield,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    id: 'admin-audit',
    label: 'Audit Logs',
    to: admin.auditLogs,
    icon: ScrollText,
    roles: [ROLES.SUPER_ADMIN],
  },
  { id: 'admin-platform-settings', label: 'Platform Settings', to: admin.platformSettings, icon: Settings, roles: [ROLES.SUPER_ADMIN] },
  { id: 'admin-platform-analytics', label: 'Platform Analytics', to: admin.platformAnalytics, icon: BarChart3 },
]
