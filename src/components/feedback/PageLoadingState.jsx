import { LoadingSpinner } from '../ui/LoadingSpinner'

export function PageLoadingState({ label = 'Loading…', bordered = true }) {
  return (
    <div
      role="status"
      className={
        bordered
          ? 'flex justify-center rounded-card border border-line bg-surface px-6 py-16 shadow-card'
          : 'flex justify-center py-12'
      }
    >
      <LoadingSpinner label={label} />
    </div>
  )
}
