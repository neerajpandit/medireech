import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { applyApiValidationErrors } from '../../../utils/apiError'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { SupplierFormFields } from '../components/suppliers/SupplierFormFields'
import { useSuppliers } from '../context/SuppliersProvider'
import { canManageSuppliers } from '../utils/supplierPermissions'
import { supplierFormSchema } from '../utils/supplierSchemas'
import { supplierToFormValues } from '../utils/supplierMappers'

export function PharmacySupplierFormPage({ mode = 'create' }) {
  const { supplierId } = useParams()
  const navigate = useNavigate()
  const user = useAuth()
  const { ensureLoaded, loadState, getSupplierById, createSupplier, updateSupplier } = useSuppliers()
  const managePermission = canManageSuppliers(user)
  const supplier = mode === 'edit' ? getSupplierById(supplierId) : null

  const [submitError, setSubmitError] = useState(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: supplierToFormValues(supplier),
  })

  useEffect(() => {
    ensureLoaded()
  }, [ensureLoaded])

  useEffect(() => {
    if (mode === 'edit' && supplier) {
      reset(supplierToFormValues(supplier))
    }
  }, [mode, reset, supplier])

  if (!managePermission.ok) {
    return (
      <PageHeader
        title="Supplier"
        description={managePermission.reason}
        actions={<Button variant="outline" to={routePaths.pharmacy.suppliers}>Back</Button>}
      />
    )
  }

  if (mode === 'edit' && loadState.status === 'success' && !supplier) {
    navigate(routePaths.pharmacy.suppliers, { replace: true })
    return null
  }

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    const result =
      mode === 'edit'
        ? await updateSupplier(supplierId, values, user)
        : await createSupplier(values, user)
    if (!result.ok) {
      if (result.apiError) {
        applyApiValidationErrors(setError, result.apiError, result.fieldMap)
      }
      setSubmitError(result.error ?? 'Unable to save supplier')
      return
    }
    navigate(mode === 'edit' ? routePaths.pharmacy.supplierDetail(supplierId) : routePaths.pharmacy.suppliers)
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title={mode === 'edit' ? 'Edit supplier' : 'Add supplier'}
        description="Supplier records are isolated to your pharmacy."
        actions={<Button variant="outline" to={routePaths.pharmacy.suppliers}>Cancel</Button>}
      />

      <Card>
        <form className="space-y-6" onSubmit={onSubmit}>
          {submitError ? (
            <p className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
              {submitError}
            </p>
          ) : null}
          <SupplierFormFields register={register} control={control} errors={errors} />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {mode === 'edit' ? 'Save changes' : 'Create supplier'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}