import { MapPinned, Search, ShieldCheck, Smartphone, Store } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { customerRoutePaths } from '../../routes/customerRoutePaths'

const STEPS = [
  {
    icon: Search,
    title: 'Search medicines',
    body: 'Look up medicines from the MediReach catalogue by name, brand, or composition.',
  },
  {
    icon: MapPinned,
    title: 'Share your location',
    body: 'Allow location when you are ready so we can show pharmacies near you. The site works without it.',
  },
  {
    icon: Store,
    title: 'Check pharmacy availability',
    body: 'See which verified pharmacies nearby list stock for the medicine you need.',
  },
  {
    icon: Smartphone,
    title: 'Reserve in the app',
    body: 'Complete reservations and prescription uploads in the MediReach customer app when a pharmacy accepts them.',
  },
]

const FAQ = [
  {
    question: 'Do I need an account to search medicines?',
    answer:
      'No. Medicine search and public pharmacy profiles use the same public APIs as the customer app and do not require sign-in on the website.',
  },
  {
    question: 'Why does MediReach ask for my location?',
    answer:
      'Nearby pharmacy and availability APIs require latitude and longitude. We only request location when you choose to, and you can retry if permission was denied.',
  },
  {
    question: 'Can I reserve medicines on the website?',
    answer:
      'Reservations follow the existing customer app workflow with OTP sign-in and pharmacy confirmation. Use Get App for the full reservation journey until web checkout is connected.',
  },
  {
    question: 'Are all pharmacies on MediReach verified?',
    answer:
      'Public pharmacy profiles are limited to approved, active pharmacies. Verification status is shown when the API provides it.',
  },
]

export function HowItWorksSection() {
  return (
    <section className="border-t border-line bg-surface py-14 md:py-16" aria-labelledby="how-it-works-heading">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <h2 id="how-it-works-heading" className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
          How MediReach works
        </h2>
        <p className="mt-2 max-w-2xl text-muted">
          A straightforward path from search to pharmacy discovery, using the same backend as our customer mobile app.
        </p>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-line bg-canvas p-5 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-primary">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary">Step {index + 1}</p>
              <h3 className="mt-1 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function FindPharmaciesSection() {
  return (
    <section className="py-14 md:py-16" aria-labelledby="find-pharmacies-heading">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-mint via-surface to-canvas p-8 md:p-10">
          <h2 id="find-pharmacies-heading" className="text-2xl font-semibold text-ink md:text-3xl">
            Find nearby pharmacies
          </h2>
          <p className="mt-3 max-w-xl text-muted">
            Browse pharmacies around you after setting location, or start from a medicine and see who has it in stock.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button to={customerRoutePaths.pharmacies} size="lg" className="min-h-11 w-full sm:w-auto">
              Explore pharmacies
            </Button>
            <Button to={customerRoutePaths.medicines} variant="outline" size="lg" className="min-h-11 w-full sm:w-auto">
              Open medicine search
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function WhyMediReachSection() {
  const points = [
    {
      icon: ShieldCheck,
      title: 'Trusted catalogue',
      body: 'Medicine details come from the central catalogue your pharmacies already use—no duplicate inventory logic.',
    },
    {
      icon: MapPinned,
      title: 'Location-aware discovery',
      body: 'Distance-sorted pharmacy results use the same geospatial queries as the Flutter customer experience.',
    },
    {
      icon: Store,
      title: 'Pharmacy-first fulfilment',
      body: 'You collect from a real pharmacy. Availability reflects partner stock, not simulated quantities.',
    },
  ]

  return (
    <section className="border-t border-line bg-surface py-14 md:py-16" aria-labelledby="why-medireech-heading">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <h2 id="why-medireech-heading" className="text-2xl font-semibold text-ink md:text-3xl">
          Why use MediReach
        </h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {points.map((point) => (
            <li key={point.title} className="rounded-2xl border border-line bg-canvas p-6">
              <point.icon className="h-8 w-8 text-primary" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-ink">{point.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{point.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function AppPromoSection() {
  return (
    <section className="py-14 md:py-16" aria-labelledby="app-promo-heading">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="flex flex-col gap-6 rounded-2xl border border-line bg-ink p-8 text-surface md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <h2 id="app-promo-heading" className="text-2xl font-semibold md:text-3xl">
              Get the MediReach customer app
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80">
              OTP sign-in, reservations, prescription uploads, and pickup notifications live in the mobile app today. The
              website focuses on search and discovery.
            </p>
          </div>
          <Button to={customerRoutePaths.getApp} variant="secondary" size="lg" className="shrink-0">
            Learn about the app
          </Button>
        </div>
      </div>
    </section>
  )
}

export function FaqSection() {
  return (
    <section className="border-t border-line bg-surface py-14 md:py-16" aria-labelledby="faq-heading">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <h2 id="faq-heading" className="text-2xl font-semibold text-ink md:text-3xl">
          Frequently asked questions
        </h2>
        <dl className="mt-8 divide-y divide-line">
          {FAQ.map((item) => (
            <div key={item.question} className="py-5">
              <dt className="text-base font-semibold text-ink">{item.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}