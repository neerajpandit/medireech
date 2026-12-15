import { Link } from 'react-router-dom'
import { customerRoutePaths } from '../routes/customerRoutePaths'

const FOOTER_LINKS = [
  { to: customerRoutePaths.privacy, label: 'Privacy' },
  { to: customerRoutePaths.terms, label: 'Terms' },
  { to: customerRoutePaths.contact, label: 'Contact' },
  { to: customerRoutePaths.about, label: 'About' },
]

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-ink">MediReach</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Search medicines and discover nearby pharmacies with availability information. Reservations and pickup are
              completed through verified partner pharmacies.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="text-sm font-medium text-ink hover:text-primary">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-8 border-t border-line pt-6 pb-[env(safe-area-inset-bottom)] text-xs text-muted md:pb-0">
          © {new Date().getFullYear()} MediReach. Medicine availability depends on pharmacy stock and location.
        </p>
      </div>
    </footer>
  )
}