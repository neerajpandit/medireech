import { useEffect, useMemo } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { routePaths } from '../../../routes/routePaths'
import { useAuth } from '../../../hooks/useAuth'
import { MedicineForm } from '../components/medicines/MedicineForm'
import { useMedicineCatalogue } from '../context/MedicineCatalogueProvider'
import { medicineToFormValues } from '../utils/medicineFormSchema'

export function MedicineFormPage({ mode = 'create' }) {
  const navigate = useNavigate()
  const { medicineId } = useParams()
  const user = useAuth()
  const adminName = user?.name ?? 'Admin'

  const { ensureLoaded, loadState, getMedicineById, createMedicine, updateMedicine, findDuplicates } =
    useMedicineCatalogue()

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  const medicine = mode === 'edit' ? getMedicineById(medicineId) : null
  const initialValues = useMemo(() => (medicine ? medicineToFormValues(medicine) : undefined), [medicine])

  if (loadState.status === 'success' && mode === 'edit' && !medicine) {
    return <Navigate to={routePaths.admin.medicines} replace />
  }

  const handleSubmit = async (payload) => {
    if (mode === 'edit' && medicine) {
      const result = await updateMedicine(medicine.id, payload, adminName)
      if (result.ok) navigate(routePaths.admin.medicineDetail(medicine.id))
      return
    }
    const result = await createMedicine(payload, adminName)
    if (result.ok) navigate(routePaths.admin.medicineDetail(result.medicine.id))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={mode === 'edit' ? 'Edit medicine' : 'Create official medicine'}
        description="Structured catalogue entry for pharmacy inventory and customer search."
        actions={
          <Button variant="outline" to={mode === 'edit' && medicine ? routePaths.admin.medicineDetail(medicine.id) : routePaths.admin.medicines}>
            Cancel
          </Button>
        }
      />
      <MedicineForm
        initialValues={initialValues}
        excludeMedicineId={medicine?.id}
        findDuplicates={findDuplicates}
        onSubmit={handleSubmit}
        onCancel={() =>
          navigate(
            mode === 'edit' && medicine ? routePaths.admin.medicineDetail(medicine.id) : routePaths.admin.medicines,
          )
        }
        submitLabel={mode === 'edit' ? 'Save changes' : 'Save medicine'}
      />
    </div>
  )
}
