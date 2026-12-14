import { Button } from '../../../components/ui/Button'
import { customerRoutePaths } from '../routes/customerRoutePaths'

export function CartStickyActions({ disabled }) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 p-3 shadow-[0_-8px_24px_rgb(31_41_55/0.08)] backdrop-blur md:static md:shadow-none md:mt-0 md:border-0 md:bg-transparent md:p-0"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row md:max-w-none">
        <Button
          to={`${customerRoutePaths.pharmacies}?mode=medicines`}
          size="lg"
          className="w-full min-h-11"
          disabled={disabled}
        >
          Find pharmacies for this list
        </Button>
        <Button
          to={`${customerRoutePaths.pharmacies}?mode=prescription`}
          variant="outline"
          size="lg"
          className="hidden w-full min-h-11 sm:flex sm:w-auto"
        >
          Upload prescription
        </Button>
      </div>
    </div>
  )
}