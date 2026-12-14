import { AboutPage } from './pages/AboutPage'
import { CustomerComingSoonPage } from './pages/CustomerComingSoonPage'
import { CartPage } from './pages/CartPage'
import { MedicineDetailPage } from './pages/MedicineDetailPage'
import { MedicineSearchPage } from './pages/MedicineSearchPage'
import { PharmacyDiscoveryPage } from './pages/PharmacyDiscoveryPage'
import { GetAppPage } from './pages/GetAppPage'
import { HomePage } from './pages/HomePage'
import { HowItWorksPage } from './pages/HowItWorksPage'
import { CustomerInfoPage } from './pages/CustomerInfoPage'
import { customerRoutePaths } from './routes/customerRoutePaths'

export const customerRoutes = [
  { index: true, element: <HomePage /> },
  { path: 'medicines', element: <MedicineSearchPage /> },
  { path: 'medicines/:medicineId', element: <MedicineDetailPage /> },
  { path: 'cart', element: <CartPage />, handle: { customerHideStickyCartBar: true } },
  { path: 'pharmacies', element: <PharmacyDiscoveryPage /> },
  {
    path: 'pharmacies/:pharmacyId',
    element: (
      <CustomerComingSoonPage
        title="Pharmacy profile"
        description="Public pharmacy profiles use GET /api/v1/pharmacies/:pharmacyId/public."
        phaseNote="Phase 4 — public profile, directions, and contact actions."
      />
    ),
  },
  { path: 'how-it-works', element: <HowItWorksPage /> },
  { path: 'about', element: <AboutPage /> },
  { path: 'get-app', element: <GetAppPage /> },
  {
    path: 'privacy',
    element: (
      <CustomerInfoPage title="Privacy" description="How MediReach handles customer information on the public website.">
        <p>
          Public medicine and pharmacy search does not require an account. Location coordinates are used only to query
          nearby APIs and are stored in your browser session until cleared.
        </p>
        <p>Detailed privacy policies will be published before production launch.</p>
      </CustomerInfoPage>
    ),
  },
  {
    path: 'terms',
    element: (
      <CustomerInfoPage title="Terms of use" description="Terms for using the MediReach customer website.">
        <p>
          Medicine information is provided for discovery purposes. Always consult a qualified healthcare professional
          before taking medication. Availability and pricing are confirmed by the pharmacy at the time of purchase or
          reservation.
        </p>
      </CustomerInfoPage>
    ),
  },
  {
    path: 'contact',
    element: (
      <CustomerInfoPage title="Contact" description="Reach MediReach for customer support.">
        <p>Customer support channels are managed through the MediReach platform. Use the customer app support section or your pharmacy of choice for order-specific questions.</p>
      </CustomerInfoPage>
    ),
  },
]

export { customerRoutePaths }