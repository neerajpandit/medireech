import { CustomerInfoPage } from './CustomerInfoPage'
import { HowItWorksSection } from '../components/home/HomeSections'

export function HowItWorksPage() {
  return (
    <>
      <CustomerInfoPage
        title="How it works"
        description="Learn how MediReach connects medicine search with nearby pharmacy availability."
      >
        <p>
          MediReach uses one shared medicine catalogue and inventory network for the customer mobile app and this
          website. When you search, we query the same public endpoints pharmacies already rely on—no separate database.
        </p>
      </CustomerInfoPage>
      <HowItWorksSection />
    </>
  )
}