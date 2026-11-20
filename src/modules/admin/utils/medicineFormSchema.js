import { z } from 'zod'

const compositionSchema = z.object({
  ingredientName: z.string().trim().min(1, 'Ingredient name is required'),
  strength: z.coerce.number().positive('Strength must be positive'),
  unit: z.string().trim().min(1, 'Unit is required'),
})

export const medicineFormSchema = z.object({
  medicineName: z.string().trim().min(1, 'Medicine name is required'),
  brandName: z.string().trim().optional(),
  genericName: z.string().trim().min(1, 'Generic name is required'),
  manufacturer: z.string().trim().optional(),
  description: z.string().trim().optional(),
  compositions: z.array(compositionSchema).min(1, 'At least one ingredient is required'),
  dosageForm: z.string().min(1, 'Dosage form is required'),
  routeOfAdministration: z.string().min(1, 'Route is required'),
  packQuantity: z.coerce.number().positive('Pack quantity is required'),
  packUnit: z.string().min(1, 'Pack unit is required'),
  prescriptionType: z.string().min(1, 'Prescription classification is required'),
  catalogueStatus: z.enum(['ACTIVE', 'INACTIVE']),
  searchVisibility: z.boolean(),
  internalNotes: z.string().optional(),
})

export const suggestionFormSchema = medicineFormSchema.omit({
  catalogueStatus: true,
  searchVisibility: true,
  internalNotes: true,
}).extend({
  additionalNotes: z.string().trim().min(1, 'Please explain why this medicine is missing from the catalogue'),
})

export function formValuesToMedicinePayload(values) {
  return {
    medicineName: values.medicineName.trim(),
    brandName: values.brandName?.trim() ?? '',
    genericName: values.genericName.trim(),
    manufacturer: values.manufacturer?.trim() ?? '',
    description: values.description?.trim() ?? '',
    compositions: values.compositions.map((row) => ({
      ingredientName: row.ingredientName.trim(),
      strength: Number(row.strength),
      unit: row.unit.trim(),
    })),
    dosageForm: values.dosageForm,
    routeOfAdministration: values.routeOfAdministration,
    packSize: { quantity: Number(values.packQuantity), unit: values.packUnit },
    prescriptionType: values.prescriptionType,
    catalogueStatus: values.catalogueStatus,
    searchVisibility: values.searchVisibility,
    internalNotes: values.internalNotes?.trim() ?? '',
  }
}

export function medicineToFormValues(medicine) {
  if (!medicine) return undefined
  return {
    medicineName: medicine.medicineName,
    brandName: medicine.brandName ?? '',
    genericName: medicine.genericName,
    manufacturer: medicine.manufacturer ?? '',
    description: medicine.description ?? '',
    compositions: medicine.compositions?.length
      ? medicine.compositions
      : [{ ingredientName: '', strength: '', unit: 'mg' }],
    dosageForm: medicine.dosageForm,
    routeOfAdministration: medicine.routeOfAdministration,
    packQuantity: medicine.packSize?.quantity ?? '',
    packUnit: medicine.packSize?.unit ?? 'TABLETS',
    prescriptionType: medicine.prescriptionType,
    catalogueStatus: medicine.catalogueStatus,
    searchVisibility: medicine.searchVisibility ?? false,
    internalNotes: medicine.internalNotes ?? '',
  }
}
