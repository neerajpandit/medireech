import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { filterSupportTickets } from './supportTicketQueries.js'

const sampleTickets = [
  { id: 'TKT-A', status: 'ESCALATED', escalationHistory: [{ resolvedAt: null }] },
  { id: 'TKT-B', status: 'OPEN', escalationHistory: [] },
  {
    id: 'TKT-C',
    status: 'RESOLVED',
    escalationHistory: [{ resolvedAt: '2026-01-01T00:00:00.000Z' }],
  },
]

describe('filterSupportTickets escalation filter', () => {
  it('filters escalated tickets', () => {
    const rows = filterSupportTickets(sampleTickets, { search: '', escalationFilter: 'escalated' })
    assert.equal(rows.length, 1)
    assert.equal(rows[0].id, 'TKT-A')
  })

  it('filters not escalated tickets', () => {
    const rows = filterSupportTickets(sampleTickets, { search: '', escalationFilter: 'not_escalated' })
    assert.equal(rows.length, 1)
    assert.equal(rows[0].id, 'TKT-B')
  })

  it('filters resolved escalation tickets', () => {
    const rows = filterSupportTickets(sampleTickets, { search: '', escalationFilter: 'resolved' })
    assert.equal(rows.length, 1)
    assert.equal(rows[0].id, 'TKT-C')
  })

  it('combines escalation filter with status filter', () => {
    const rows = filterSupportTickets(sampleTickets, {
      search: '',
      status: 'RESOLVED',
      escalationFilter: 'resolved',
    })
    assert.equal(rows.length, 1)
    assert.equal(rows[0].id, 'TKT-C')
  })
})
