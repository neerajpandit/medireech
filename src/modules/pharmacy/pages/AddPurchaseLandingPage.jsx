import { Link } from 'react-router-dom'
import { FileUp, Pill } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { routePaths } from '../../../routes/routePaths'

export function AddPurchaseLandingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add purchased medicines"
        description="Enter medicines manually or upload a purchase invoice."
        actions={
          <Button variant="outline" to={routePaths.pharmacy.inventory}>
            Back to inventory
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex h-full flex-col border-line">
          <div className="flex flex-1 flex-col gap-4 p-6">
            <OptionIcon className="bg-success-soft text-success" icon={<Pill className="h-5 w-5" />} />
            <div>
              <h2 className="text-lg font-semibold text-ink">Add Medicines Manually</h2>
              <p className="mt-2 text-sm text-muted">
                Enter multiple medicines in an invoice-style purchase entry screen with automatic calculations.
              </p>
            </div>
            <Link
              to={routePaths.pharmacy.inventoryAddManual}
              className="mt-auto text-sm font-semibold text-success hover:underline"
            >
              Add manually →
            </Link>
          </div>
        </Card>

        <Card className="flex h-full flex-col border-line">
          <div className="flex flex-1 flex-col gap-4 p-6">
            <OptionIcon className="bg-info-soft text-info" icon={<FileUp className="h-5 w-5" />} />
            <div>
              <h2 className="text-lg font-semibold text-ink">Upload Purchase Bill</h2>
              <p className="mt-2 text-sm text-muted">
                Upload supplier invoice and use automated extraction once OCR integration is available.
              </p>
            </div>
            <Link
              to={routePaths.pharmacy.inventoryAddUpload}
              className="mt-auto text-sm font-semibold text-info hover:underline"
            >
              Upload bill →
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}

function OptionIcon({ className, icon }) {
  return <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${className}`}>{icon}</span>
}