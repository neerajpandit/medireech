import { ConfirmDialog } from '../../../../components/ui/ConfirmDialog'

export function MedicineStatusModal({ open, medicine, onClose, onConfirm }) {
  if (!medicine) return null
  const activating = medicine.catalogueStatus !== 'ACTIVE'

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title={activating ? 'Activate medicine?' : 'Deactivate medicine?'}
      description={
        activating
          ? `${medicine.medicineName} will be eligible for inventory selection when active. Customer search still requires search visibility to be enabled separately.`
          : `${medicine.medicineName} will no longer appear in new customer search results or new inventory selection. Existing pharmacy inventory references, batches and reservations are preserved. The record is not deleted.`
      }
      confirmLabel={activating ? 'Activate' : 'Deactivate'}
      tone={activating ? 'primary' : 'danger'}
    />
  )
}
