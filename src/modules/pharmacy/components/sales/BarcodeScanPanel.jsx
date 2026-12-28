import { ScanBarcode } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../../../../components/ui/Button'
import { Input } from '../../../../components/ui/Input'
import { Modal } from '../../../../components/ui/Modal'
import { pharmacyApi } from '../../../../services/pharmacyApi'
import { findInventoryByCodeLocal } from '../../utils/inventoryBarcodeLookup'

export function BarcodeScanPanel({ medicines, batches, onMatch, disabled }) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [code, setCode] = useState('')
  const [resolving, setResolving] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const scannerRef = useRef(null)
  const scannerDivId = `${inputId}-barcode-scanner`

  const applyMatch = useCallback(
    (match) => {
      onMatch(match)
      setCode('')
      inputRef.current?.focus()
    },
    [onMatch],
  )

  const resolveCode = useCallback(
    async (raw) => {
      const trimmed = String(raw || '').trim()
      if (!trimmed || resolving) return

      const local = findInventoryByCodeLocal(medicines, batches, trimmed)
      if (local) {
        applyMatch(local)
        toast.success(`Added ${local.medicineName}`)
        return
      }

      setResolving(true)
      try {
        const result = await pharmacyApi.lookupInventoryByCode(trimmed)
        const match = result.match
        applyMatch({
          inventoryId: String(match.inventoryId),
          medicineName: match.medicine.name,
          sellableQuantity: match.sellableQuantity,
          matchedBy: match.matchedBy,
        })
        toast.success(`Added ${match.medicine.name}`)
      } catch (error) {
        toast.error(error.message ?? 'No item found for this code')
      } finally {
        setResolving(false)
      }
    },
    [applyMatch, batches, medicines, resolving],
  )

  useEffect(() => {
    if (!cameraOpen) {
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .catch(() => {})
          .finally(() => {
            scannerRef.current = null
          })
      }
      return undefined
    }

    let cancelled = false

    ;(async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode')
        if (cancelled) return

        const scanner = new Html5Qrcode(scannerDivId)
        scannerRef.current = scanner

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 280, height: 120 } },
          (decoded) => {
            setCameraOpen(false)
            resolveCode(decoded)
          },
          () => {},
        )
      } catch {
        toast.error('Camera scan is not available on this device')
        setCameraOpen(false)
      }
    })()

    return () => {
      cancelled = true
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {})
        scannerRef.current.clear().catch(() => {})
        scannerRef.current = null
      }
    }
  }, [cameraOpen, resolveCode, scannerDivId])

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="min-w-0 flex-1">
        <Input
          ref={inputRef}
          label="Scan barcode / SKU"
          hint="USB scanners: focus here and scan. Or use camera."
          placeholder="Scan or type code, then Enter"
          value={code}
          disabled={disabled || resolving}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              resolveCode(code)
            }
          }}
        />
      </div>
      <Button type="button" variant="secondary" disabled={disabled || resolving} onClick={() => resolveCode(code)} className="mb-7 text-white">
        Add item
      </Button>
      <Button type="button" variant="outline" disabled={disabled} onClick={() => setCameraOpen(true)} className="mb-7">
        <ScanBarcode className="h-4 w-4" aria-hidden />
        Camera
      </Button>

      <Modal open={cameraOpen} title="Scan barcode" onClose={() => setCameraOpen(false)}>
        <p className="mb-3 text-sm text-muted">Point the camera at a barcode or QR on the pack / shelf label.</p>
        <div id={scannerDivId} className="min-h-[240px] overflow-hidden rounded-lg bg-canvas" />
      </Modal>
    </div>
  )
}