import { SETTINGS_SECTIONS } from '../../../../constants/pharmacySettings'
import { cn } from '../../../../utils/cn'

export function SettingsNav({ activeSection, onChange }) {
  return (
    <>
      <nav className="hidden w-56 shrink-0 lg:block" aria-label="Settings sections">
        <ul className="space-y-1">
          {SETTINGS_SECTIONS.map((section) => (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => onChange(section.id)}
                className={cn(
                  'w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition',
                  activeSection === section.id
                    ? 'bg-mint text-primary'
                    : 'text-muted hover:bg-canvas hover:text-ink',
                )}
              >
                {section.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="lg:hidden">
        <label htmlFor="settings-section" className="mb-1 block text-sm font-medium text-ink">
          Settings section
        </label>
        <select
          id="settings-section"
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
          value={activeSection}
          onChange={(event) => onChange(event.target.value)}
        >
          {SETTINGS_SECTIONS.map((section) => (
            <option key={section.id} value={section.id}>
              {section.label}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}
