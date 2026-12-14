import { formatCompositionLine } from './medicineDisplay'

function normalize(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

function compositionKey(compositions) {
  return [...(compositions ?? [])]
    .map((row) => `${normalize(row.ingredientName)}:${row.strength}:${normalize(row.unit)}`)
    .sort()
    .join('|')
}

export function findPossibleDuplicateMedicines(medicines, candidate, excludeId = null) {
  const name = normalize(candidate.medicineName)
  const brand = normalize(candidate.brandName)
  const generic = normalize(candidate.genericName)
  const dosageForm = normalize(candidate.dosageForm)
  const compKey = compositionKey(candidate.compositions)

  return medicines.filter((medicine) => {
    if (excludeId && medicine.id === excludeId) return false

    const score =
      (name && normalize(medicine.medicineName) === name ? 2 : 0) +
      (generic && normalize(medicine.genericName) === generic ? 2 : 0) +
      (brand && normalize(medicine.brandName) === brand ? 1 : 0) +
      (dosageForm && normalize(medicine.dosageForm) === dosageForm ? 1 : 0) +
      (compKey && compositionKey(medicine.compositions) === compKey ? 3 : 0)

    const partialName =
      name.length > 3 &&
      (normalize(medicine.medicineName).includes(name) || name.includes(normalize(medicine.medicineName)))

    return score >= 3 || (partialName && generic && normalize(medicine.genericName) === generic)
  })
}

export function medicineMatchSummary(medicine) {
  return {
    id: medicine.id,
    medicineName: medicine.medicineName,
    brandName: medicine.brandName,
    genericName: medicine.genericName,
    composition: formatCompositionLine(medicine.compositions),
    strength: medicine.compositions?.map((row) => `${row.strength}${row.unit}`).join(' / '),
    dosageForm: medicine.dosageForm,
    catalogueStatus: medicine.catalogueStatus,
  }
}
