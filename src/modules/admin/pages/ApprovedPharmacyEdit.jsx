import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Input } from '../../../components/ui/Input'
import { useAuth } from '../../../hooks/useAuth'
import { routePaths } from '../../../routes/routePaths'
import { useApprovedPharmacies } from '../context/ApprovedPharmaciesProvider'
import { approvedPharmacyEditSchema } from '../utils/approvedPharmacyEditSchema'
import { credentialsChanged } from '../utils/approvedPharmacyWorkflow'

function toFormValues(pharmacy) {
  return {
    pharmacyName: pharmacy.pharmacy.name,
    registrationNumber: pharmacy.pharmacy.registrationNumber,
    licenceNumber: pharmacy.pharmacy.licenceNumber,
    contactNumber: pharmacy.pharmacy.contactNumber,
    email: pharmacy.pharmacy.email,
    ownerName: pharmacy.owner.fullName,
    ownerEmail: pharmacy.owner.email,
    ownerMobile: pharmacy.owner.mobile,
    shopNumber: pharmacy.address.shopNumber,
    street: pharmacy.address.street,
    area: pharmacy.address.area,
    city: pharmacy.address.city,
    state: pharmacy.address.state,
    pinCode: pharmacy.address.pinCode,
  }
}

export function ApprovedPharmacyEdit() {
  const { pharmacyId } = useParams()
  const user = useAuth()
  const adminName = user?.name ?? 'Admin'
  const { getPharmacyById, updatePharmacyDetails } = useApprovedPharmacies()
  const pharmacy = getPharmacyById(pharmacyId)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingValues, setPendingValues] = useState(null)

  const defaultValues = useMemo(() => (pharmacy ? toFormValues(pharmacy) : undefined), [pharmacy])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(approvedPharmacyEditSchema),
    defaultValues,
    values: defaultValues,
  })

  if (!pharmacy) {
    return <Navigate to={routePaths.admin.pharmacies} replace />
  }

  const submit = handleSubmit((values) => {
    setPendingValues(values)
    setConfirmOpen(true)
  })

  const confirmSave = () => {
    if (!pendingValues) return
    updatePharmacyDetails(
      pharmacy.id,
      {
        ...pendingValues,
        address: {
          shopNumber: pendingValues.shopNumber,
          street: pendingValues.street,
          area: pendingValues.area,
          city: pendingValues.city,
          state: pendingValues.state,
          pinCode: pendingValues.pinCode,
        },
      },
      adminName,
    )
    setConfirmOpen(false)
    setPendingValues(null)
  }

  const willFlagReverification =
    pendingValues &&
    credentialsChanged(pharmacy, {
      pharmacy: {
        registrationNumber: pendingValues.registrationNumber,
        licenceNumber: pendingValues.licenceNumber,
      },
    })

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit ${pharmacy.pharmacy.name}`}
        description="Update permitted business and contact fields. Verification decisions cannot be edited here."
        actions={
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} to={routePaths.admin.pharmacyDetail(pharmacy.id)}>
            Back to details
          </Button>
        }
      />

      <form onSubmit={submit} className="space-y-6">
        <Card title="Business information">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Pharmacy name" error={errors.pharmacyName?.message} {...register('pharmacyName')} />
            <Input label="Registration number" error={errors.registrationNumber?.message} {...register('registrationNumber')} />
            <Input label="Licence number" error={errors.licenceNumber?.message} {...register('licenceNumber')} />
            <Input label="Contact number" error={errors.contactNumber?.message} {...register('contactNumber')} />
            <Input label="Email" error={errors.email?.message} {...register('email')} />
          </div>
        </Card>

        <Card title="Owner contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Owner name" error={errors.ownerName?.message} {...register('ownerName')} />
            <Input label="Owner email" error={errors.ownerEmail?.message} {...register('ownerEmail')} />
            <Input label="Owner mobile" error={errors.ownerMobile?.message} {...register('ownerMobile')} />
          </div>
        </Card>

        <Card title="Address">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Shop / building" error={errors.shopNumber?.message} {...register('shopNumber')} />
            <Input label="Street / locality" error={errors.street?.message} {...register('street')} />
            <Input label="Area" error={errors.area?.message} {...register('area')} />
            <Input label="City" error={errors.city?.message} {...register('city')} />
            <Input label="State" error={errors.state?.message} {...register('state')} />
            <Input label="PIN code" error={errors.pinCode?.message} {...register('pinCode')} />
          </div>
        </Card>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={isSubmitting}>
            Review changes
          </Button>
          <Button variant="outline" to={routePaths.admin.pharmacyDetail(pharmacy.id)}>
            Cancel
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Save pharmacy changes"
        description={
          willFlagReverification
            ? 'Registration or licence details changed. The pharmacy will be flagged for re-verification (ACTION_REQUIRED) in mock state.'
            : 'Save administrative updates and record an activity history entry.'
        }
        confirmLabel="Save changes"
        onClose={() => {
          setConfirmOpen(false)
          setPendingValues(null)
        }}
        onConfirm={confirmSave}
      />
    </div>
  )
}
