import { FileUp, Loader2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { routePaths } from '../../../routes/routePaths'
import { pharmacyApi } from '../../../services/pharmacyApi'
import { mapExtractionToPurchaseForm } from '../utils/purchaseInvoiceMapper'

const ACCEPT = '.pdf,application/pdf,image/jpeg,image/png,image/webp'

export function UploadPurchaseInvoicePage() {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [extracting, setExtracting] = useState(false)

  const runExtraction = async () => {
    if (!file) {
      toast.error('Choose an invoice PDF first')
      return
    }
    setExtracting(true)
    try {
      const result = await pharmacyApi.extractPurchaseInvoice(file)
      const formValues = mapExtractionToPurchaseForm(result.extraction)
      if (!formValues?.lines?.length) {
        toast.error('No medicine lines found', {
          description: (result.extraction?.warnings || []).join(' ') || 'Try manual entry.',
        })
        return
      }
      const warnings = result.extraction?.warnings || []
      if (warnings.length) {
        toast.message('Review extracted data', { description: warnings[0] })
      } else {
        toast.success(`Loaded ${formValues.lines.length} lines from invoice`)
      }
      navigate(routePaths.pharmacy.inventoryAddManual, {
        state: { extractedPurchase: formValues, extractionMeta: result.extraction?.meta },
      })
    } catch (error) {
      toast.error(error.message ?? 'Could not read invoice')
    } finally {
      setExtracting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload purchase bill"
        description="Upload a supplier invoice PDF. We extract text and pre-fill the purchase table for your review."
        actions={
          <Button variant="outline" to={routePaths.pharmacy.inventoryAdd}>
            Back
          </Button>
        }
      />

      <Card title="Invoice file">
        <div className="flex flex-col items-center gap-4 py-8">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-info-soft text-info">
            <FileUp className="h-7 w-7" />
          </span>
          <p className="max-w-lg text-center text-sm text-muted">
            Use text-based PDF bills (like your sample invoice). Scanned image-only PDFs and photos will need full OCR in
            a later update — for now, export PDF with selectable text or add medicines manually.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
            {file ? file.name : 'Choose PDF file'}
          </Button>
          <Button type="button" loading={extracting} disabled={!file} onClick={runExtraction}>
            {extracting ? 'Extracting…' : 'Extract & review lines'}
          </Button>
          {extracting ? (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Reading invoice…
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  )
}