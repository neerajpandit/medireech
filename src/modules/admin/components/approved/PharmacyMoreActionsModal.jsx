import { Ban, Power, PowerOff } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Modal } from '../../../../components/ui/Modal'
import { canActivateAccount, canDeactivateAccount, canSuspendPharmacy } from '../../utils/approvedPharmacyWorkflow'

export function PharmacyMoreActionsModal({ open, pharmacy, onClose, onActivate, onDeactivate, onSuspend }) {
  if (!pharmacy) return null

  const activateCheck = canActivateAccount(pharmacy)
  const canDeactivate = canDeactivateAccount(pharmacy)
  const canSuspend = canSuspendPharmacy(pharmacy)

  return (
    <Modal
      open={open}
      title="Pharmacy actions"
      description={`Manage platform access for ${pharmacy.pharmacy.name}. Mock state only.`}
      onClose={onClose}
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-2">
        <Button
          className="w-full justify-start"
          variant="outline"
          leftIcon={<Power className="h-4 w-4" />}
          disabled={!activateCheck.ok}
          title={activateCheck.ok ? undefined : activateCheck.reason}
          onClick={() => {
            onClose()
            onActivate(pharmacy)
          }}
        >
          Activate account
        </Button>
        <Button
          className="w-full justify-start"
          variant="outline"
          leftIcon={<PowerOff className="h-4 w-4" />}
          disabled={!canDeactivate}
          onClick={() => {
            onClose()
            onDeactivate(pharmacy)
          }}
        >
          Deactivate account
        </Button>
        <Button
          className="w-full justify-start"
          variant="danger"
          leftIcon={<Ban className="h-4 w-4" />}
          disabled={!canSuspend}
          onClick={() => {
            onClose()
            onSuspend(pharmacy)
          }}
        >
          Suspend pharmacy
        </Button>
      </div>
    </Modal>
  )
}
