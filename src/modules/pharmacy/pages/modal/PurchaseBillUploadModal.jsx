
import { useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileImage,
  FileText,
  FileUp,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react'

const emptyItem = () => ({
  id: crypto.randomUUID(),
  name: '',
  batchNumber: '',
  expiryDate: '',
  quantity: 1,
  freeQuantity: 0,
  unit: 'Strip',
  purchasePrice: 0,
  mrp: 0,
  gstRate: 12,
  discount: 0,
})

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)

const initialInvoice = {
  supplierName: '',
  supplierGSTIN: '',
  invoiceNumber: '',
  invoiceDate: new Date().toISOString().slice(0, 10),
  dueDate: '',
  paymentMode: 'Credit',
  notes: '',
}

export function PurchaseBillUploadModal({ open, onClose }) {
  const fileInputRef = useRef(null)

  const [step, setStep] = useState(1)
  const [file, setFile] = useState(null)
  const [invoice, setInvoice] = useState(initialInvoice)
  const [items, setItems] = useState([emptyItem()])
  const [showDuplicateNotice, setShowDuplicateNotice] = useState(false)

  const [errors, setErrors] = useState({})
  const [showReview, setShowReview] = useState(false)

  const updateInvoice = (key, value) => {
    setInvoice((previous) => ({
      ...previous,
      [key]: value,
    }))
  }

  const updateItem = (id, key, value) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, [key]: value }
          : item,
      ),
    )
  }

  const addItem = () => {
    setItems((previous) => [...previous, emptyItem()])
  }

  const removeItem = (id) => {
    setItems((previous) =>
      previous.length > 1
        ? previous.filter((item) => item.id !== id)
        : previous,
    )
  }

  const handleFile = (selectedFile) => {
    if (!selectedFile) return

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(selectedFile.type)) {
      setErrors({
        file: 'Please upload a PDF, JPG, PNG or WEBP file.',
      })
      return
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrors({
        file: 'File size should not exceed 10 MB.',
      })
      return
    }

    setErrors({})
    setFile(selectedFile)
  }

  const calculations = useMemo(() => {
    let subtotal = 0
    let discount = 0
    let totalTax = 0
    let totalQuantity = 0

    const calculatedItems = items.map((item) => {
      const quantity = Math.max(0, Number(item.quantity) || 0)
      const freeQuantity = Math.max(0, Number(item.freeQuantity) || 0)
      const price = Math.max(0, Number(item.purchasePrice) || 0)
      const discountRate = Math.max(0, Number(item.discount) || 0)
      const gstRate = Math.max(0, Number(item.gstRate) || 0)

      const gross = quantity * price
      const discountAmount = gross * discountRate / 100
      const taxable = gross - discountAmount
      const tax = taxable * gstRate / 100
      const total = taxable + tax

      subtotal += gross
      discount += discountAmount
      totalTax += tax
      totalQuantity += quantity + freeQuantity

      return {
        ...item,
        gross,
        discountAmount,
        taxable,
        tax,
        total,
        totalQuantity: quantity + freeQuantity,
      }
    })

    return {
      calculatedItems,
      subtotal,
      discount,
      taxableAmount: subtotal - discount,
      totalTax,
      total: subtotal - discount + totalTax,
      totalQuantity,
    }
  }, [items])

  const updateStep = (nextStep) => {
    setStep(nextStep)
    setShowReview(false)
  }

  const validateInvoice = () => {
    const nextErrors = {}

    if (!invoice.supplierName.trim()) {
      nextErrors.supplierName = 'Supplier name is required.'
    }

    if (!invoice.supplierGSTIN.trim()) {
      nextErrors.supplierGSTIN = 'Supplier GSTIN is required.'
    } else if (
      !/^[0-9A-Z]{15}$/i.test(invoice.supplierGSTIN.trim())
    ) {
      nextErrors.supplierGSTIN = 'Enter a valid 15-character GSTIN.'
    }

    if (!invoice.invoiceNumber.trim()) {
      nextErrors.invoiceNumber = 'Invoice number is required.'
    }

    if (!invoice.invoiceDate) {
      nextErrors.invoiceDate = 'Invoice date is required.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length) return false

    // Actual duplicate checking requires the backend.
    setShowDuplicateNotice(true)
    return true
  }

  const validateItems = () => {
    const invalid = items.some(
      (item) =>
        !item.name.trim() ||
        !item.batchNumber.trim() ||
        !item.expiryDate ||
        Number(item.quantity) <= 0 ||
        Number(item.purchasePrice) < 0 ||
        Number(item.mrp) <= 0,
    )

    if (invalid) {
      setErrors({
        items: 'Complete medicine name, batch, expiry, quantity, purchase price and MRP for every row.',
      })
      return false
    }

    setErrors({})
    return true
  }

  const resetModal = () => {
    setStep(1)
    setFile(null)
    setInvoice(initialInvoice)
    setItems([emptyItem()])
    setErrors({})
    setShowReview(false)
    setShowDuplicateNotice(false)
    onClose?.()
  }

  if (!open) return null

  const steps = [
    { number: 1, label: 'Upload Bill' },
    { number: 2, label: 'Invoice Details' },
    { number: 3, label: 'Verify Items' },
    { number: 4, label: 'Review' },
  ]

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-5">

      <div className="flex max-h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Receipt size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Upload Purchase Bill
              </h2>
              <p className="text-xs text-slate-500">
                Add medicines and batches through a supplier invoice.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetModal}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X size={21} />
          </button>
        </div>

        {/* STEPPER */}

        <div className="border-b border-slate-100 px-5 py-5 sm:px-8">

          <div className="mx-auto flex max-w-3xl items-center">

            {steps.map((item, index) => {
              const completed = step > item.number
              const active = step === item.number

              return (
                <div
                  key={item.number}
                  className="flex flex-1 items-center last:flex-none"
                >
                  <div className="flex flex-col items-center gap-2">

                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition ${
                        completed
                          ? 'bg-emerald-600 text-white'
                          : active
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                            : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {completed ? <Check size={17} /> : item.number}
                    </div>

                    <span
                      className={`whitespace-nowrap text-[10px] font-semibold sm:text-xs ${
                        active
                          ? 'text-blue-700'
                          : completed
                            ? 'text-emerald-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>

                  {index !== steps.length - 1 && (
                    <div
                      className={`mx-2 mb-5 h-0.5 flex-1 sm:mx-5 ${
                        completed ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
              )
            })}

          </div>
        </div>

        {/* CONTENT */}

        <div className="flex-1 overflow-y-auto bg-slate-50/70 p-4 sm:p-7">

          {/* STEP 1 - UPLOAD */}

          {step === 1 && (
            <div className="mx-auto max-w-3xl space-y-6">

              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Upload supplier invoice
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Select the original purchase invoice from your computer.
                </p>
              </div>

              <div
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  handleFile(event.dataTransfer.files?.[0])
                }}
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border-2 border-dashed border-blue-200 bg-white px-5 py-12 text-center transition hover:border-blue-500 hover:bg-blue-50/40"
              >
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <FileUp size={30} />
                </div>

                <p className="font-semibold text-slate-800">
                  Drag and drop your purchase bill here
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Or click to browse files
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {['PDF', 'JPG', 'PNG', 'WEBP'].map((type) => (
                    <span
                      key={type}
                      className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500"
                    >
                      {type}
                    </span>
                  ))}
                </div>

                <p className="mt-4 text-xs text-slate-400">
                  Maximum file size: 10 MB
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={(event) => handleFile(event.target.files?.[0])}
                />
              </div>

              {errors.file && (
                <p className="text-sm text-red-600">{errors.file}</p>
              )}

              {file && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                  <div className="flex min-w-0 items-center gap-3">
                    {file.type === 'application/pdf' ? (
                      <FileText className="shrink-0 text-red-500" />
                    ) : (
                      <FileImage className="shrink-0 text-blue-500" />
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      setFile(null)
                    }}
                    className="rounded-lg p-2 text-slate-500 hover:bg-white"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              )}

              <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <AlertCircle className="mt-0.5 shrink-0 text-amber-600" size={19} />

                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Invoice verification required
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-800">
                    Uploaded documents will not update inventory automatically.
                    Medicine details and quantities must be verified before posting.
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!file}
                  onClick={() => updateStep(2)}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue <ArrowRight size={17} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 - INVOICE DETAILS */}

          {step === 2 && (
            <div className="mx-auto max-w-4xl space-y-5">

              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Supplier and invoice information
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the details exactly as printed on the purchase bill.
                </p>
              </div>

              <div className="grid gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">

                <Field
                  label="Supplier / Distributor Name"
                  required
                  value={invoice.supplierName}
                  error={errors.supplierName}
                  onChange={(v) => updateInvoice('supplierName', v)}
                  placeholder="Enter supplier name"
                />

                <Field
                  label="Supplier GSTIN"
                  required
                  value={invoice.supplierGSTIN}
                  error={errors.supplierGSTIN}
                  onChange={(v) => updateInvoice('supplierGSTIN', v.toUpperCase())}
                  placeholder="15-character GSTIN"
                  maxLength={15}
                />

                <Field
                  label="Invoice Number"
                  required
                  value={invoice.invoiceNumber}
                  error={errors.invoiceNumber}
                  onChange={(v) => updateInvoice('invoiceNumber', v)}
                  placeholder="e.g. INV/2026/001"
                />

                <Field
                  label="Invoice Date"
                  type="date"
                  required
                  value={invoice.invoiceDate}
                  error={errors.invoiceDate}
                  onChange={(v) => updateInvoice('invoiceDate', v)}
                />

                <Field
                  label="Payment Due Date"
                  type="date"
                  value={invoice.dueDate}
                  onChange={(v) => updateInvoice('dueDate', v)}
                />

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Payment Mode
                  </label>
                  <select
                    value={invoice.paymentMode}
                    onChange={(e) => updateInvoice('paymentMode', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option>Credit</option>
                    <option>Cash</option>
                    <option>UPI</option>
                    <option>Bank Transfer</option>
                    <option>Cheque</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Purchase Notes
                  </label>
                  <textarea
                    value={invoice.notes}
                    onChange={(e) => updateInvoice('notes', e.target.value)}
                    rows={3}
                    placeholder="Optional notes..."
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex gap-3">
                  <ShieldCheck className="shrink-0 text-amber-600" size={20} />
                  <div>
                    <p className="text-sm font-semibold text-amber-900">
                      Duplicate invoice protection
                    </p>
                    <p className="mt-1 text-xs leading-5 text-amber-800">
                      Duplicate checking will use supplier GSTIN, invoice number
                      and invoice date when backend integration is connected.
                    </p>
                  </div>
                </div>
              </div>

              {showDuplicateNotice && (
                <p className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
                  Invoice details are filled. Actual duplicate verification is pending backend integration.
                </p>
              )}

              <div className="flex justify-between gap-3">
                <SecondaryButton onClick={() => updateStep(1)}>
                  <ArrowLeft size={16} /> Back
                </SecondaryButton>

                <PrimaryButton
                  onClick={() => {
                    if (validateInvoice()) updateStep(3)
                  }}
                >
                  Continue <ArrowRight size={16} />
                </PrimaryButton>
              </div>
            </div>
          )}

          {/* STEP 3 - MEDICINE ITEMS */}

          {step === 3 && (
            <div className="space-y-5">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Verify purchase items
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Add the medicines and batch details appearing on the invoice.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Plus size={17} /> Add medicine
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white">

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-left text-xs">

                    <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Medicine / Batch</th>
                        <th className="px-3 py-3">Expiry</th>
                        <th className="px-3 py-3">Qty</th>
                        <th className="px-3 py-3">Free Qty</th>
                        <th className="px-3 py-3">Unit</th>
                        <th className="px-3 py-3">Purchase Price</th>
                        <th className="px-3 py-3">MRP</th>
                        <th className="px-3 py-3">GST %</th>
                        <th className="px-3 py-3">Disc %</th>
                        <th className="px-3 py-3 text-right">Amount</th>
                        <th className="px-3 py-3"></th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">

                      {calculations.calculatedItems.map((item, index) => (
                        <tr key={item.id} className="align-top">

                          <td className="w-56 px-4 py-3">
                            <input
                              value={item.name}
                              onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                              placeholder="Medicine name"
                              className="mb-2 w-full rounded-md border border-slate-200 px-2 py-2 text-xs outline-none focus:border-blue-500"
                            />

                            <input
                              value={item.batchNumber}
                              onChange={(e) => updateItem(item.id, 'batchNumber', e.target.value)}
                              placeholder="Batch number"
                              className="w-full rounded-md border border-slate-200 px-2 py-2 text-xs outline-none focus:border-blue-500"
                            />

                            <span className="mt-1 block text-[10px] text-slate-400">
                              Item #{index + 1}
                            </span>
                          </td>

                          <td className="px-3 py-3">
                            <input
                              type="date"
                              value={item.expiryDate}
                              onChange={(e) => updateItem(item.id, 'expiryDate', e.target.value)}
                              className="w-32 rounded-md border border-slate-200 px-2 py-2 text-xs"
                            />
                          </td>

                          <td className="px-3 py-3">
                            <NumberInput
                              value={item.quantity}
                              onChange={(v) => updateItem(item.id, 'quantity', v)}
                            />
                          </td>

                          <td className="px-3 py-3">
                            <NumberInput
                              value={item.freeQuantity}
                              onChange={(v) => updateItem(item.id, 'freeQuantity', v)}
                            />
                          </td>

                          <td className="px-3 py-3">
                            <select
                              value={item.unit}
                              onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                              className="w-24 rounded-md border border-slate-200 px-2 py-2 text-xs"
                            >
                              <option>Strip</option>
                              <option>Box</option>
                              <option>Bottle</option>
                              <option>Piece</option>
                              <option>Vial</option>
                              <option>Tube</option>
                              <option>Pack</option>
                            </select>
                          </td>

                          {['purchasePrice', 'mrp'].map((key) => (
                            <td key={key} className="px-3 py-3">
                              <NumberInput
                                value={item[key]}
                                onChange={(v) => updateItem(item.id, key, v)}
                                step="0.01"
                              />
                            </td>
                          ))}

                          <td className="px-3 py-3">
                            <select
                              value={item.gstRate}
                              onChange={(e) => updateItem(item.id, 'gstRate', e.target.value)}
                              className="w-16 rounded-md border border-slate-200 px-2 py-2 text-xs"
                            >
                              {[0, 5, 12, 18, 28].map((rate) => (
                                <option key={rate} value={rate}>
                                  {rate}%
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="px-3 py-3">
                            <NumberInput
                              value={item.discount}
                              onChange={(v) => updateItem(item.id, 'discount', v)}
                            />
                          </td>

                          <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-slate-800">
                            {money(item.total)}
                          </td>

                          <td className="px-3 py-3">
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              disabled={items.length === 1}
                              className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                              title="Remove item"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>

                        </tr>
                      ))}

                    </tbody>
                  </table>
                </div>

                {errors.items && (
                  <p className="border-t border-red-100 bg-red-50 p-3 text-xs text-red-600">
                    {errors.items}
                  </p>
                )}

                <div className="border-t border-slate-100 p-4">
                  <button
                    type="button"
                    onClick={addItem}
                    className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <Plus size={16} /> Add another medicine
                  </button>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-bold text-slate-800">
                    Inventory matching
                  </p>

                  <div className="mt-3 space-y-3 text-xs text-slate-500">
                    <div className="flex justify-between">
                      <span>Medicine catalogue matching</span>
                      <span className="font-semibold text-amber-600">
                        Pending integration
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Batch matching</span>
                      <span className="font-semibold text-amber-600">
                        Pending integration
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Expiry validation</span>
                      <span className="font-semibold text-blue-600">
                        Entered manually
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-bold text-slate-800">
                    Purchase calculation
                  </p>

                  <div className="mt-3 space-y-2 text-xs">
                    <SummaryLine label="Gross amount" value={money(calculations.subtotal)} />
                    <SummaryLine label="Discount" value={money(calculations.discount)} />
                    <SummaryLine label="Taxable amount" value={money(calculations.taxableAmount)} />
                    <SummaryLine label="GST" value={money(calculations.totalTax)} />
                    <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-900">
                      <span>Invoice total</span>
                      <span>{money(calculations.total)}</span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Illustrative line-item calculation. Invoice-level rounding,
                      tax allocation and freight adjustments require verification.
                    </p>
                  </div>
                </div>

              </div>

              <div className="flex justify-between gap-3">
                <SecondaryButton onClick={() => updateStep(2)}>
                  <ArrowLeft size={16} /> Back
                </SecondaryButton>

                <PrimaryButton
                  onClick={() => {
                    if (validateItems()) updateStep(4)
                  }}
                >
                  Review purchase <ArrowRight size={16} />
                </PrimaryButton>
              </div>

            </div>
          )}

          {/* STEP 4 - REVIEW */}

          {step === 4 && (
            <div className="mx-auto max-w-4xl space-y-5">

              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Review purchase invoice
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Check all invoice and medicine details before posting.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">

                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">SUPPLIER</p>
                    <p className="mt-1 font-bold text-slate-900">
                      {invoice.supplierName}
                    </p>
                    <p className="text-xs text-slate-500">
                      GSTIN: {invoice.supplierGSTIN}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">INVOICE NUMBER</p>
                    <p className="mt-1 font-bold text-slate-900">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      Date: {invoice.invoiceDate}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">Uploaded document</span>
                    <span className="max-w-[60%] truncate font-medium text-slate-800">
                      {file?.name}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between text-sm">
                    <span className="text-slate-500">Payment mode</span>
                    <span className="font-medium">{invoice.paymentMode}</span>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

                <div className="border-b border-slate-100 px-5 py-4">
                  <h4 className="text-sm font-bold text-slate-800">
                    Purchase items ({items.length})
                  </h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Medicine</th>
                        <th className="px-3 py-3">Batch</th>
                        <th className="px-3 py-3">Expiry</th>
                        <th className="px-3 py-3">Quantity</th>
                        <th className="px-5 py-3 text-right">Amount</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {calculations.calculatedItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-5 py-3 font-semibold text-slate-800">
                            {item.name}
                          </td>
                          <td className="px-3 py-3">{item.batchNumber}</td>
                          <td className="px-3 py-3">{item.expiryDate}</td>
                          <td className="px-3 py-3">
                            {item.totalQuantity} {item.unit}
                          </td>
                          <td className="px-5 py-3 text-right font-semibold">
                            {money(item.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="ml-auto max-w-sm space-y-3">
                  <SummaryLine label="Gross amount" value={money(calculations.subtotal)} />
                  <SummaryLine label="Discount" value={money(calculations.discount)} />
                  <SummaryLine label="Taxable amount" value={money(calculations.taxableAmount)} />
                  <SummaryLine label="GST" value={money(calculations.totalTax)} />

                  <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold">
                    <span>Grand Total</span>
                    <span className="text-blue-700">
                      {money(calculations.total)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    Total received quantity: {calculations.totalQuantity}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex gap-3">
                  <AlertCircle className="shrink-0 text-amber-600" size={20} />
                  <div>
                    <p className="text-sm font-bold text-amber-900">
                      Purchase posting is not connected yet
                    </p>
                    <p className="mt-1 text-xs leading-5 text-amber-800">
                      This is currently a frontend-only review. The invoice,
                      supplier, duplicate checks, audit history and stock
                      updates will be connected to the backend in the next phase.
                      No inventory quantities have been changed.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-3">
                <SecondaryButton onClick={() => updateStep(3)}>
                  <ArrowLeft size={16} /> Edit items
                </SecondaryButton>

                <button
                  type="button"
                  disabled
                  title="Available after backend integration"
                  className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                  <CheckCircle2 size={17} />
                  Confirm Purchase
                </button>
              </div>

            </div>
          )}

        </div>

        {/* FOOTER */}

        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-5 py-3">
          <p className="text-[10px] text-slate-400">
            Purchase invoice · Frontend preview
          </p>

          <button
            type="button"
            onClick={resetModal}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required,
  error,
  maxLength,
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <input
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-100 ${
          error
            ? 'border-red-300 focus:border-red-500'
            : 'border-slate-200 focus:border-blue-500'
        }`}
      />

      {error && (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      )}
    </div>
  )
}

function NumberInput({ value, onChange, step = '1' }) {
  return (
    <input
      type="number"
      min="0"
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-20 rounded-md border border-slate-200 px-2 py-2 text-xs outline-none focus:border-blue-500"
    />
  )
}

function SummaryLine({ label, value }) {
  return (
    <div className="flex justify-between gap-3 text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-slate-800">{value}</span>
    </div>
  )
}

function PrimaryButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
    >
      {children}
    </button>
  )
}

function SecondaryButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
    >
      {children}
    </button>
  )
}
