import { Button } from '../../../components/ui/Button'
import { CustomerPageShell } from '../components/CustomerPageShell'
import { PageMeta } from '../components/PageMeta'
import { customerRoutePaths } from '../routes/customerRoutePaths'

/**
 * Shell for customer flows wired in upcoming phases (search, pharmacy map, etc.).
 */
export function CustomerComingSoonPage({ title, description, phaseNote }) {
  return (
    <>
      <PageMeta title={title} description={description} />
      <CustomerPageShell width="narrow" className="py-16 text-center">
        <h1 className="text-3xl font-semibold text-ink">{title}</h1>
        <p className="mt-4 text-muted">{description}</p>
        {phaseNote ? (
          <p className="mt-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">{phaseNote}</p>
        ) : null}
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
          <Button to={customerRoutePaths.home} className="min-h-11 w-full sm:w-auto">
            Back to home
          </Button>
          <Button to={customerRoutePaths.medicines} variant="outline" className="min-h-11 w-full sm:w-auto">
            Medicines
          </Button>
        </div>
      </CustomerPageShell>
    </>
  )
}