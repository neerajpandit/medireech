import { PageMeta } from '../components/PageMeta'
import { HeroMedicineSearch } from '../components/HeroMedicineSearch'
import {
  AppPromoSection,
  FaqSection,
  FindPharmaciesSection,
  HowItWorksSection,
  WhyMediReachSection,
} from '../components/home/HomeSections'

export function HomePage() {
  return (
    <>
      <PageMeta
        title="Find medicines and pharmacies"
        description="Search medicines and find nearby pharmacies with availability information on MediReach."
      />
      <section className="bg-gradient-to-b from-mint/80 via-canvas to-canvas pb-10 pt-8 sm:pb-12 sm:pt-10 md:pb-16 md:pt-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 md:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">MediReach for customers</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink md:text-4xl lg:text-[2.75rem] lg:leading-tight">
              Find Medicines. Discover Nearby Pharmacies.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
              Search for medicines and find nearby pharmacies with availability information.
            </p>
          </div>
          <div className="mt-8 max-w-4xl">
            <HeroMedicineSearch />
          </div>
        </div>
      </section>
      <HowItWorksSection />
      <FindPharmaciesSection />
      <WhyMediReachSection />
      <AppPromoSection />
      <FaqSection />
    </>
  )
}