const today = new Date()
today.setHours(0, 0, 0, 0)

function addDays(days) {
  const date = new Date(today)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export const initialInventoryMedicines = [
  {
    id: 'inv_med_001',
    catalogueId: 'MED-1001',
    name: 'Paracetamol',
    brand: 'Dolo',
    composition: 'Paracetamol 650 mg',
    strength: '650 mg',
    dosageForm: 'Tablet',
    prescriptionCategory: 'OTC',
    lowStockThreshold: 40,
  },
  {
    id: 'inv_med_002',
    catalogueId: 'MED-1002',
    name: 'Amoxicillin',
    brand: 'Moxikind',
    composition: 'Amoxicillin trihydrate',
    strength: '500 mg',
    dosageForm: 'Capsule',
    prescriptionCategory: 'Prescription',
    lowStockThreshold: 25,
  },
  {
    id: 'inv_med_003',
    catalogueId: 'MED-1004',
    name: 'Metformin',
    brand: 'Glycomet',
    composition: 'Metformin hydrochloride',
    strength: '500 mg',
    dosageForm: 'Tablet',
    prescriptionCategory: 'Prescription',
    lowStockThreshold: 30,
  },
  {
    id: 'inv_med_004',
    catalogueId: 'MED-1005',
    name: 'Atorvastatin',
    brand: 'Atorva',
    composition: 'Atorvastatin calcium',
    strength: '10 mg',
    dosageForm: 'Tablet',
    prescriptionCategory: 'Prescription',
    lowStockThreshold: 20,
  },
  {
    id: 'inv_med_005',
    catalogueId: 'MED-1006',
    name: 'Cetirizine',
    brand: 'Alerid',
    composition: 'Cetirizine dihydrochloride',
    strength: '10 mg',
    dosageForm: 'Tablet',
    prescriptionCategory: 'OTC',
    lowStockThreshold: 15,
  },
  {
    id: 'inv_med_006',
    catalogueId: 'MED-1003',
    name: 'Azithromycin',
    brand: 'Azee',
    composition: 'Azithromycin dihydrate',
    strength: '500 mg',
    dosageForm: 'Tablet',
    prescriptionCategory: 'Prescription',
    lowStockThreshold: 12,
  },
]

export const initialInventoryBatches = [
  {
    id: 'bat_001',
    medicineId: 'inv_med_001',
    batchNumber: 'DL650-A24',
    manufacturingDate: addDays(-200),
    expiryDate: addDays(420),
    physicalQuantity: 120,
    reservedQuantity: 10,
    receivedDate: addDays(-30),
    purchasePrice: 1.85,
    mrp: 4.0,
    sellingPrice: 3.5,
    status: 'ACTIVE',
  },
  {
    id: 'bat_002',
    medicineId: 'inv_med_001',
    batchNumber: 'DL650-B25',
    manufacturingDate: addDays(-60),
    expiryDate: addDays(45),
    receivedDate: addDays(-14),
    physicalQuantity: 80,
    mrp: 4.25,
    reservedQuantity: 0,
    purchasePrice: 1.95,
    sellingPrice: 3.75,
    status: 'ACTIVE',
  },
  {
    id: 'bat_003',
    medicineId: 'inv_med_002',
    batchNumber: 'MX500-C24',
    manufacturingDate: addDays(-120),
    expiryDate: addDays(280),
    physicalQuantity: 60,
    reservedQuantity: 15,
    purchasePrice: 4.2,
    sellingPrice: 7.5,
    status: 'ACTIVE',
  },
  {
    id: 'bat_004',
    medicineId: 'inv_med_002',
    batchNumber: 'MX500-D23',
    manufacturingDate: addDays(-400),
    expiryDate: addDays(-12),
    physicalQuantity: 8,
    reservedQuantity: 0,
    purchasePrice: 3.9,
    sellingPrice: 7.0,
    status: 'EXPIRED',
  },
  {
    id: 'bat_005',
    medicineId: 'inv_med_003',
    batchNumber: 'GM500-E25',
    manufacturingDate: addDays(-90),
    expiryDate: addDays(500),
    physicalQuantity: 18,
    reservedQuantity: 6,
    purchasePrice: 2.1,
    sellingPrice: 4.25,
    status: 'ACTIVE',
  },
  {
    id: 'bat_006',
    medicineId: 'inv_med_003',
    batchNumber: 'GM500-F25',
    manufacturingDate: addDays(-30),
    expiryDate: addDays(540),
    physicalQuantity: 50,
    reservedQuantity: 0,
    purchasePrice: 2.15,
    sellingPrice: 4.5,
    status: 'ACTIVE',
  },
  {
    id: 'bat_007',
    medicineId: 'inv_med_004',
    batchNumber: 'AT10-G24',
    manufacturingDate: addDays(-150),
    expiryDate: addDays(30),
    physicalQuantity: 35,
    reservedQuantity: 5,
    purchasePrice: 5.5,
    sellingPrice: 9.99,
    status: 'ACTIVE',
  },
  {
    id: 'bat_008',
    medicineId: 'inv_med_005',
    batchNumber: 'CT10-H24',
    manufacturingDate: addDays(-300),
    expiryDate: addDays(200),
    physicalQuantity: 0,
    reservedQuantity: 0,
    purchasePrice: 1.2,
    sellingPrice: 2.75,
    status: 'ACTIVE',
  },
  {
    id: 'bat_009',
    medicineId: 'inv_med_005',
    batchNumber: 'CT10-I23',
    manufacturingDate: addDays(-500),
    expiryDate: addDays(-30),
    physicalQuantity: 12,
    reservedQuantity: 0,
    purchasePrice: 1.1,
    sellingPrice: 2.5,
    status: 'EXPIRED',
  },
  {
    id: 'bat_010',
    medicineId: 'inv_med_006',
    batchNumber: 'AZ500-J25',
    manufacturingDate: addDays(-45),
    expiryDate: addDays(600),
    receivedDate: addDays(-10),
    physicalQuantity: 24,
    reservedQuantity: 12,
    purchasePrice: 8.5,
    mrp: 16.0,
    sellingPrice: 14.0,
    status: 'ACTIVE',
  },
  {
    id: 'bat_011',
    medicineId: 'inv_med_001',
    batchNumber: 'DL650-QHOLD',
    manufacturingDate: addDays(-100),
    expiryDate: addDays(300),
    receivedDate: addDays(-20),
    physicalQuantity: 15,
    reservedQuantity: 0,
    quarantinedQuantity: 15,
    purchasePrice: 1.9,
    mrp: 4.0,
    sellingPrice: 3.5,
    status: 'ACTIVE',
  },
]

export function loadMockInventory() {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        medicines: structuredClone(initialInventoryMedicines),
        batches: structuredClone(initialInventoryBatches),
      })
    }, 400)
  })
}

export { buildOpeningMovementsFromBatches, createMovementId } from './stockMovements.mock.js'

export function createMedicineId() {
  return `inv_med_${Date.now().toString(36)}`
}

export function createBatchId() {
  return `bat_${Date.now().toString(36)}`
}
