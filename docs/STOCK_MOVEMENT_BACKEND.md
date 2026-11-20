# Stock movement ledger — backend integration (IM-5)

Frontend mock uses `InventoryProvider.recordStockMovement`. Production backend should provide:

## Endpoints

| Operation | Suggested route | Notes |
|-----------|-----------------|-------|
| Create movement | `POST /pharmacy/inventory/stock-movements` | Atomic with batch quantity update |
| List movements | `GET /pharmacy/inventory/stock-movements` | Filters + pagination |
| Movement detail | `GET /pharmacy/inventory/stock-movements/:id` | Read-only |

## Request (create)

- `medicineId`, `batchId`, `movementType`, `direction` (required for `STOCK_CORRECTION`)
- `quantity` (positive integer)
- `reason`, optional `notes`
- Optional `referenceType`, `referenceId` (reservation, purchase, etc.)
- **`Idempotency-Key` header** (or body field) to prevent duplicate submissions

## Atomicity

Single database transaction:

1. Lock batch row (pharmacy tenant scope).
2. Validate reserved/quarantine rules and available outgoing quantity.
3. Insert append-only movement row with `quantityBefore` / `quantityAfter`.
4. Update batch `physicalQuantity` (and `updatedAt`).
5. Commit or rollback entirely.

## Authorization

- Pharmacy tenant isolation on all queries.
- Roles: owner (full), staff (read-only unless policy extends), future pharmacist role aligned with central constants.
- Append-only: no `PUT`/`DELETE` on movement records; corrections are new movements.

## Audit

- Persist `performedBy` (user id), `performedByRole`, server `createdAt` / `movementDate`.

## Filters (list)

- Medicine, batch, movement type, direction, date range, performer, text search.
- Cursor or offset pagination; sort by `movementDate` desc default.

## Future references

- `PURCHASE_RECEIVED`, reservation hold/release, sale collected, returns — link via `referenceType` + `referenceId` without changing ledger append-only model.
