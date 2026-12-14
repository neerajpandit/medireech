export const initialOwnerAccountHistory = {
  own_pharm_greenleaf: [
    {
      id: 'oh_gl_1',
      at: '2025-11-04T10:00:00.000Z',
      type: 'invitation_created',
      actor: 'Meera Iyer',
      summary: 'Owner invitation created',
    },
    {
      id: 'oh_gl_2',
      at: '2025-11-05T08:30:00.000Z',
      type: 'invitation_accepted',
      actor: 'Ananya Shah',
      summary: 'Owner accepted invitation (mock)',
    },
    {
      id: 'oh_gl_3',
      at: '2025-11-05T08:31:00.000Z',
      type: 'account_activated',
      actor: 'System',
      summary: 'Owner account activated',
    },
  ],
  own_pharm_northcare: [
    {
      id: 'oh_nc_1',
      at: '2026-02-01T09:00:00.000Z',
      type: 'invitation_created',
      actor: 'Meera Iyer',
      summary: 'Owner invitation created',
    },
  ],
  own_pharm_aurora: [
    {
      id: 'oh_au_1',
      at: '2026-01-10T11:00:00.000Z',
      type: 'invitation_created',
      actor: 'Meera Iyer',
      summary: 'Owner invitation created',
    },
    {
      id: 'oh_au_2',
      at: '2026-01-12T11:00:00.000Z',
      type: 'invitation_expired',
      actor: 'System',
      summary: 'Invitation expired without acceptance',
    },
  ],
  own_pharm_suncity: [
    {
      id: 'oh_sc_1',
      at: '2026-02-01T14:00:00.000Z',
      type: 'invitation_created',
      actor: 'Meera Iyer',
      summary: 'Owner invitation created',
    },
    {
      id: 'oh_sc_2',
      at: '2026-02-03T09:00:00.000Z',
      type: 'invitation_revoked',
      actor: 'Meera Iyer',
      summary: 'Invitation revoked by Super Admin',
    },
  ],
  own_pharm_metro: [
    {
      id: 'oh_mt_1',
      at: '2023-06-02T10:00:00.000Z',
      type: 'invitation_created',
      actor: 'Meera Iyer',
      summary: 'Owner invitation created',
    },
    {
      id: 'oh_mt_2',
      at: '2023-06-03T09:00:00.000Z',
      type: 'account_activated',
      actor: 'System',
      summary: 'Owner account activated',
    },
    {
      id: 'oh_mt_3',
      at: '2026-02-20T16:00:00.000Z',
      type: 'account_deactivated',
      actor: 'Meera Iyer',
      summary: 'Owner account deactivated — owner requested temporary pause',
    },
  ],
}
