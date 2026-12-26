// import { useEffect, useState } from 'react'
// import { Button } from '../../../../components/ui/Button'
// import { Modal } from '../../../../components/ui/Modal'
// import { pharmacyApi } from '../../../../services/pharmacyApi'
// import { formatCurrency } from '../../../../utils/format'

// /** Substitutes for one catalogue medicine. Mount it with a key per medicine. */
// export function SubstituteModal({ medicineId, onSelect, onClose }) {
//   const [state, setState] = useState({ status: 'loading' })
//   const [attempt, setAttempt] = useState(0)

//   useEffect(() => {
//     let cancelled = false
//     pharmacyApi
//       .getMedicineSubstitutes(medicineId)
//       .then((data) => !cancelled && setState({ status: 'success', data }))
//       .catch((error) => !cancelled && setState({ status: 'error', message: error.message }))
//     return () => {
//       cancelled = true
//     }
//   }, [medicineId, attempt])

//   const data = state.data
//   const requested = data?.requested

//   const choose = (item) => {
//     onSelect({
//       id: String(item.inventoryId),
//       name: item.medicine.name,
//       catalogueId: String(item.medicine.id),
//       sellable: item.sellableQuantity,
//       pricing: { unitPrice: item.nextBatch?.unitPrice ?? '', maxMrp: item.nextBatch?.mrp ?? '' },
//     })
//     onClose()
//   }

//   return (
//     <Modal open title="Substitutes" onClose={onClose}>
//       {state.status === 'loading' ? <p className="text-sm text-muted">Finding substitutes…</p> : null}

//       {state.status === 'error' ? (
//         <div className="space-y-2">
//           <p className="text-sm text-danger">{state.message || 'Could not load substitutes.'}</p>
//           <Button type="button" variant="secondary" size="sm" onClick={() => {
//             setState({ status: 'loading' })
//             setAttempt((n) => n + 1)
//           }}>
//             Try again
//           </Button>
//         </div>
//       ) : null}

//       {data ? (
//         <div className="space-y-5">
//           <section>
//             <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Requested medicine</h3>
//             <MedicineRow
//               item={requested}
//               showMargin={data.canViewMargin}
//               action={requested.sellableQuantity > 0 ? 'Use this' : null}
//               onAction={() => choose(requested)}
//             />
//           </section>

//           <p className="rounded-lg bg-canvas p-3 text-xs text-muted">
//             Matched on salt, strength, dosage form, route and release type only. A pharmacist must check the
//             prescription and suitability before substituting.
//           </p>

//           {!data.canMatch ? (
//             <p className="text-sm text-ink">
//               Substitutes cannot be matched: the catalogue record is missing {data.missingDetails.join(', ')}.
//             </p>
//           ) : (
//             <>
//               <section>
//                 <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
//                   In your stock ({data.available.length})
//                 </h3>
//                 {data.available.length === 0 ? (
//                   <p className="mt-2 text-sm text-muted">No matching substitute is in stock.</p>
//                 ) : (
//                   data.available.map((item) => (
//                     <MedicineRow
//                       key={item.inventoryId}
//                       item={item}
//                       showMargin={data.canViewMargin}
//                       action="Select substitute"
//                       onAction={() => choose(item)}
//                     />
//                   ))
//                 )}
//               </section>

//               {data.other.total > 0 ? (
//                 <section>
//                   <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
//                     Other catalogue brands, not in stock ({data.other.total})
//                   </h3>
//                   <ul className="mt-2 divide-y divide-line text-sm">
//                     {data.other.items.map((medicine) => (
//                       <li key={medicine.id} className="py-2">
//                         <span className="text-ink">{medicine.name}</span>
//                         <span className="block text-xs text-muted">{describe(medicine)}</span>
//                       </li>
//                     ))}
//                   </ul>
//                   {data.other.total > data.other.items.length ? (
//                     <p className="text-xs text-muted">Showing the first {data.other.items.length}.</p>
//                   ) : null}
//                 </section>
//               ) : null}
//             </>
//           )}
//           <p className="text-xs text-muted">
//             Medicine data: Common Drug Codes for India, NRCeS, C-DAC (CC BY 4.0), modified.
//           </p>
//         </div>
//       ) : null}
//     </Modal>
//   )
// }

// function describe(medicine) {
//   return [medicine.manufacturer, medicine.packSize].filter(Boolean).join(' · ')
// }

// function MedicineRow({ item, showMargin, action, onAction }) {
//   const { medicine, sellableQuantity, nextBatch, margin } = item
//   const needsPrescription = medicine.prescriptionType !== 'OTC'
//   const prescriptionKnown = medicine.prescriptionTypeVerified !== false

//   return (
//     <div className="mt-2 rounded-lg border border-line p-3 text-sm">
//       <div className="flex items-start justify-between gap-3">
//         <div className="min-w-0">
//           <p className="font-medium text-ink">{medicine.name}</p>
//           <p className="text-xs text-muted">{medicine.composition || 'Composition not recorded'}</p>
//           <p className="text-xs text-muted">{describe(medicine)}</p>
//           {medicine.matchedAs ? (
//             <p className="text-xs text-muted">Matched by name to: {medicine.matchedAs}</p>
//           ) : null}
//         </div>
//         {needsPrescription ? (
//           <span className="shrink-0 text-xs font-medium text-danger">
//             {prescriptionKnown ? 'Prescription' : 'Check prescription'}
//           </span>
//         ) : null}
//       </div>
//       <p className={`mt-1 text-xs ${sellableQuantity > 0 ? 'text-success' : 'text-danger'}`}>
//         {sellableQuantity > 0 ? `In stock: ${sellableQuantity}` : 'Out of stock'}
//       </p>
//       {nextBatch ? (
//         <p className="text-xs text-muted">
//           Sell {formatCurrency(nextBatch.unitPrice)} · MRP {formatCurrency(nextBatch.mrp)}
//         </p>
//       ) : null}
//       {showMargin && nextBatch ? (
//         <p className="text-xs font-medium text-ink">
//           {margin
//             ? `Margin ${margin.percent}% · ${formatCurrency(margin.profit)} per unit (buy ${formatCurrency(margin.purchasePrice)})`
//             : 'Margin unavailable: purchase price not recorded'}
//         </p>
//       ) : null}
//       {action ? (
//         <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={onAction}>
//           {action}
//         </Button>
//       ) : null}
//     </div>
//   )
// }





import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../../components/ui/Button'
import { Modal } from '../../../../components/ui/Modal'
import { pharmacyApi } from '../../../../services/pharmacyApi'
import { formatCurrency } from '../../../../utils/format'

const TOP_IN_STOCK = 3
const ORDER_SUGGESTIONS = 5

/** Substitutes for one catalogue medicine. Mount it with a key per medicine. */
export function SubstituteModal({ medicineId, onSelect, onClose }) {
  const [state, setState] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    pharmacyApi
      .getMedicineSubstitutes(medicineId)
      .then((data) => !cancelled && setState({ status: 'success', data }))
      .catch((error) => !cancelled && setState({ status: 'error', message: error.message }))
    return () => {
      cancelled = true
    }
  }, [medicineId, attempt])

  // Other brands: filtered and paged on the server, since a salt can have over a thousand.
  const [filter, setFilter] = useState('')
  const [list, setList] = useState(null)
  const [busy, setBusy] = useState(false)
  const [listError, setListError] = useState('')
  const request = useRef(0)

  const loadOthers = (q, page) => {
    const id = ++request.current
    setBusy(true)
    setListError('')
    pharmacyApi
      .getMedicineSubstitutes(medicineId, { q, page })
      .then(({ other }) => {
        if (id !== request.current) return
        setList((current) => ({
          q,
          page,
          total: other.total,
          items: page > 1 ? [...(current ?? data.other).items, ...other.items] : other.items,
        }))
        setBusy(false)
      })
      .catch((error) => {
        if (id !== request.current) return
        setListError(error.message || 'Could not load more brands.')
        setBusy(false)
      })
  }

  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const search = (value) => {
    setFilter(value)
    clearTimeout(timer.current)
    request.current += 1 // drop any response for the previous text
    setBusy(true)
    timer.current = setTimeout(() => loadOthers(value.trim(), 1), 300)
  }

  const [showAllStock, setShowAllStock] = useState(false)
  const [showOthers, setShowOthers] = useState(false)

  const data = state.data
  const others = list ?? (data ? { q: '', page: 1, ...data.other } : null)
  const requested = data?.requested

  const choose = (item) => {
    onSelect({
      id: String(item.inventoryId),
      name: item.medicine.name,
      catalogueId: String(item.medicine.id),
      sellable: item.sellableQuantity,
      pricing: { unitPrice: item.nextBatch?.unitPrice ?? '', maxMrp: item.nextBatch?.mrp ?? '' },
    })
    onClose()
  }

  return (
    <Modal open title="Substitutes" onClose={onClose}>
      {state.status === 'loading' ? <p className="text-sm text-muted">Finding substitutes…</p> : null}

      {state.status === 'error' ? (
        <div className="space-y-2">
          <p className="text-sm text-danger">{state.message || 'Could not load substitutes.'}</p>
          <Button type="button" variant="secondary" size="sm" onClick={() => {
            setState({ status: 'loading' })
            setAttempt((n) => n + 1)
          }}>
            Try again
          </Button>
        </div>
      ) : null}

      {data ? (
        <div className="space-y-5">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Requested medicine</h3>
            <MedicineRow
              item={requested}
              showMargin={data.canViewMargin}
              action={requested.sellableQuantity > 0 ? 'Use this' : null}
              onAction={() => choose(requested)}
            />
          </section>

          <p className="rounded-lg bg-canvas p-3 text-xs text-muted">
            Matched on salt, strength, dosage form, route and release type only. A pharmacist must check the
            prescription and suitability before substituting.
          </p>

          {!data.canMatch ? (
            <p className="text-sm text-ink">
              Substitutes cannot be matched: the catalogue record is missing {data.missingDetails.join(', ')}.
            </p>
          ) : (
            <>
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                  In your stock ({data.available.length})
                </h3>
                {data.available.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">No matching substitute is in stock.</p>
                ) : (
                  <>
                    {data.available.length > TOP_IN_STOCK && data.canViewMargin ? (
                      <p className="mt-1 text-xs text-muted">Highest margin first.</p>
                    ) : null}
                    {(showAllStock ? data.available : data.available.slice(0, TOP_IN_STOCK)).map((item) => (
                      <MedicineRow
                        key={item.inventoryId}
                        item={item}
                        showMargin={data.canViewMargin}
                        action="Select substitute"
                        onAction={() => choose(item)}
                      />
                    ))}
                    {data.available.length > TOP_IN_STOCK && !showAllStock ? (
                      <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={() => setShowAllStock(true)}>
                        Show all {data.available.length} in stock
                      </Button>
                    ) : null}
                  </>
                )}
              </section>

              {/* With nothing in stock, suggest a few to order from familiar companies. */}
              {data.available.length === 0 && !showOthers && data.other.items.some((m) => m.fromStockedCompany) ? (
                <section>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                    To order, from companies you stock
                  </h3>
                  <BrandList items={data.other.items.filter((m) => m.fromStockedCompany).slice(0, ORDER_SUGGESTIONS)} />
                </section>
              ) : null}

              {data.other.total > 0 ? (
                <section>
                  <button
                    type="button"
                    aria-expanded={showOthers}
                    className="text-sm font-medium text-primary underline"
                    onClick={() => setShowOthers((open) => !open)}
                  >
                    {showOthers ? 'Hide' : 'Show'} {data.other.total} other brands (not in stock, for ordering)
                  </button>
                  {showOthers ? (
                    <>
                  <input
                    type="search"
                    aria-label="Filter brands"
                    placeholder="Filter by brand or company"
                    maxLength={80}
                    value={filter}
                    onChange={(event) => search(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
                  />
                  <BrandList items={others.items} />
                  {!busy && others.total === 0 ? <p className="text-sm text-muted">No brand matches.</p> : null}
                  {listError ? <p className="text-sm text-danger">{listError}</p> : null}
                  <p className="mt-2 text-xs text-muted">
                    {busy ? 'Loading…' : `Showing ${others.items.length} of ${others.total}`}
                  </p>
                  {others.items.length < others.total ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="mt-2"
                      disabled={busy}
                      onClick={() => loadOthers(others.q, others.page + 1)}
                    >
                      Show more
                    </Button>
                  ) : null}
                    </>
                  ) : null}
                </section>
              ) : null}
            </>
          )}
          <p className="text-xs text-muted">
            Medicine data: Common Drug Codes for India, NRCeS, C-DAC (CC BY 4.0), modified.
          </p>
        </div>
      ) : null}
    </Modal>
  )
}

function BrandList({ items }) {
  return (
    <ul className="mt-2 divide-y divide-line text-sm">
      {items.map((medicine) => (
        <li key={medicine.id} className="py-2">
          <span className="text-ink">{medicine.name}</span>
          <span className="block text-xs text-muted">{describe(medicine)}</span>
          {medicine.fromStockedCompany ? (
            <span className="block text-xs text-success">You stock this company</span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

function describe(medicine) {
  return [medicine.manufacturer, medicine.packSize].filter(Boolean).join(' · ')
}

function MedicineRow({ item, showMargin, action, onAction }) {
  const { medicine, sellableQuantity, nextBatch, margin } = item
  const needsPrescription = medicine.prescriptionType !== 'OTC'
  const prescriptionKnown = medicine.prescriptionTypeVerified !== false

  return (
    <div className="mt-2 rounded-lg border border-line p-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-ink">{medicine.name}</p>
          <p className="text-xs text-muted">{medicine.composition || 'Composition not recorded'}</p>
          <p className="text-xs text-muted">{describe(medicine)}</p>
          {medicine.matchedAs ? (
            <p className="text-xs text-muted">Matched by name to: {medicine.matchedAs}</p>
          ) : null}
        </div>
        {needsPrescription ? (
          <span className="shrink-0 text-xs font-medium text-danger">
            {prescriptionKnown ? 'Prescription' : 'Check prescription'}
          </span>
        ) : null}
      </div>
      <p className={`mt-1 text-xs ${sellableQuantity > 0 ? 'text-success' : 'text-danger'}`}>
        {sellableQuantity > 0 ? `In stock: ${sellableQuantity}` : 'Out of stock'}
      </p>
      {nextBatch ? (
        <p className="text-xs text-muted">
          Sell {formatCurrency(nextBatch.unitPrice)} · MRP {formatCurrency(nextBatch.mrp)}
        </p>
      ) : null}
      {showMargin && nextBatch ? (
        <p className="text-xs font-medium text-ink">
          {margin
            ? `Margin ${margin.percent}% · ${formatCurrency(margin.profit)} per unit (buy ${formatCurrency(margin.purchasePrice)})`
            : 'Margin unavailable: purchase price not recorded'}
        </p>
      ) : null}
      {action ? (
        <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={onAction}>
          {action}
        </Button>
      ) : null}
    </div>
  )
}
