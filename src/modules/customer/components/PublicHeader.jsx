import { Menu, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../utils/cn'
import { routePaths } from '../../../routes/routePaths'
import { LocationSelector } from './LocationSelector'
import { PublicMobileNav } from './PublicMobileNav'
import { customerRoutePaths } from '../routes/customerRoutePaths'
import { useCustomerCart } from '../hooks/useCustomerCart'

const navLinkClass = ({ isActive }) =>
  cn(
    'rounded-lg px-2.5 py-2 text-sm font-medium transition xl:px-3',
    isActive ? 'bg-mint text-primary' : 'text-ink hover:bg-canvas',
  )

const NAV_ITEMS = [
  { to: customerRoutePaths.home, label: 'Home', end: true },
  { to: customerRoutePaths.medicines, label: 'Medicines' },
  { to: customerRoutePaths.pharmacies, label: 'Pharmacies', shortLabel: 'Pharmacies' },
  { to: customerRoutePaths.howItWorks, label: 'How It Works', shortLabel: 'How it works' },
  { to: customerRoutePaths.about, label: 'About Us', shortLabel: 'About' },
  { to: customerRoutePaths.getApp, label: 'Get App', shortLabel: 'App' },
]

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { count } = useCustomerCart()

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <a
        href="#customer-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:shadow-card"
      >
        Skip to content
      </a>
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:gap-3 sm:py-3 md:px-6">
        <Link to={customerRoutePaths.home} className="flex min-w-0 shrink-0 items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm sm:h-10 sm:w-10">
            <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
              <path d="M20 3.5c-8 0-14.5 6.3-14.5 14.1C5.5 27.8 20 37 20 37s14.5-9.2 14.5-19.4C34.5 9.8 28 3.5 20 3.5Z" fill="white" fillOpacity=".16" stroke="white" strokeWidth="1.6" />
              <rect x="17.3" y="10.5" width="5.4" height="18" rx="1.2" fill="white" />
              <rect x="11" y="16.8" width="18" height="5.4" rx="1.2" fill="white" />
              <circle cx="20" cy="19.5" r="2.1" fill="#0F766E" />
            </svg>
          </span>
          <span className="hidden min-w-0 sm:block">
            <span className="block truncate text-sm font-bold leading-tight tracking-[-0.03em] text-ink">MediReach</span>
            <span className="block truncate text-[10px] font-medium text-primary">Your Pharmacy, Just Around the Corner.</span>
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-0.5 lg:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocationSelector />
          <Link
            to={customerRoutePaths.cart}
            className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium text-ink hover:bg-canvas"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">List</span>
            {count > 0 ? (
              <span className="rounded-full bg-primary px-1.5 text-xs font-semibold text-white">{count}</span>
            ) : null}
          </Link>
          <Button to={routePaths.login} variant="ghost" size="sm" className="hidden xl:inline-flex">
            Pharmacy sign in
          </Button>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:hidden">
          <Link
            to={customerRoutePaths.cart}
            className="relative inline-flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-canvas md:hidden"
            aria-label={`Medicine list${count ? `, ${count} items` : ''}`}
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-canvas"
            aria-expanded={mobileOpen}
            aria-controls="customer-mobile-nav"
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span className="sr-only">{mobileOpen ? 'Close menu' : 'Open menu'}</span>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <PublicMobileNav id="customer-mobile-nav" open={mobileOpen} onClose={() => setMobileOpen(false)} items={NAV_ITEMS} />
    </header>
  )
}