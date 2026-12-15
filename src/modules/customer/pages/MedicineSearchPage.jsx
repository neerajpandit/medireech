import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Select } from '../../../components/ui/Select'
import { DOSAGE_FORM_LABELS, PRESCRIPTION_TYPE_LABELS } from '../../../constants/medicines'
import { CustomerPageShell } from '../components/CustomerPageShell'
import { MedicineInlineSearch } from '../components/MedicineInlineSearch'
import { PageMeta } from '../components/PageMeta'
import { PUBLIC_DOSAGE_FORMS } from '../constants/catalogueFilters'
import { parseMedicineSearchParams, buildMedicineSearchParams } from '../utils/medicineSearchParams'

export function MedicineSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseMedicineSearchParams(searchParams), [searchParams])

  return (
    <>
      <PageMeta
        title={filters.q ? `Medicines matching “${filters.q}”` : 'Medicine search'}
        description="Search the MediReach medicine catalogue and add medicines to your list without leaving the page."
      />
      <CustomerPageShell width="content">
        <header>
          <h1 className="text-2xl font-semibold text-ink md:text-3xl">Medicine search</h1>
          <p className="mt-2 text-muted">
            Type to see matching medicines. Add each one to your list, then search again for the next — no page changes.
          </p>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Select
            aria-label="Dosage form filter"
            value={filters.dosageForm}
            className="min-h-11 w-full"
            onChange={(event) => {
              const params = buildMedicineSearchParams({ ...filters, dosageForm: event.target.value, page: 1 })
              setSearchParams(params)
            }}
          >
            <option value="">All forms</option>
            {PUBLIC_DOSAGE_FORMS.map((value) => (
              <option key={value} value={value}>
                {DOSAGE_FORM_LABELS[value]}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Prescription type filter"
            value={filters.prescriptionType}
            className="min-h-11 w-full"
            onChange={(event) => {
              const params = buildMedicineSearchParams({ ...filters, prescriptionType: event.target.value, page: 1 })
              setSearchParams(params)
            }}
          >
            <option value="">All prescription types</option>
            <option value="OTC">{PRESCRIPTION_TYPE_LABELS.OTC}</option>
            <option value="PRESCRIPTION_REQUIRED">{PRESCRIPTION_TYPE_LABELS.PRESCRIPTION_REQUIRED}</option>
            <option value="SCHEDULED">Scheduled drug</option>
          </Select>
        </div>

        <MedicineInlineSearch
          id="medicines-page-search"
          className="mt-6"
          initialQuery={filters.q}
          autoFocus
          showLocation
          syncUrl
          dosageForm={filters.dosageForm}
          prescriptionType={filters.prescriptionType}
        />
      </CustomerPageShell>
    </>
  )
}