import { CustomerInfoPage } from './CustomerInfoPage'

export function AboutPage() {
  return (
    <CustomerInfoPage
      title="About MediReach"
      description="MediReach helps customers discover medicines and partner pharmacies across India."
    >
      <p>
        MediReach is a healthcare marketplace focused on medicine discovery and pharmacy availability. We connect
        customers with verified pharmacies that manage their own inventory on the platform.
      </p>
      <p>
        Pharmacy owners use MediReach dashboards for stock, reservations, and compliance. Customers use the public
        catalogue and nearby search to decide where to visit or reserve through the mobile app.
      </p>
    </CustomerInfoPage>
  )
}