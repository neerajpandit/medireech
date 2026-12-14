/** Central therapeutic category hierarchy (Super Admin catalogue source of truth for mock data). */
export const MEDICINE_CATEGORY_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
}

export const MEDICINE_CATEGORIES = [
  {
    id: 'cat_healthcare',
    parentId: null,
    name: 'Healthcare',
    slug: 'healthcare',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 0,
  },
  {
    id: 'cat_pain_relief',
    parentId: 'cat_healthcare',
    name: 'Pain Relief & Fever',
    slug: 'pain-relief-fever',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 10,
  },
  {
    id: 'cat_antibiotics',
    parentId: 'cat_healthcare',
    name: 'Antibiotics',
    slug: 'antibiotics',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 20,
  },
  {
    id: 'cat_cough_cold',
    parentId: 'cat_healthcare',
    name: 'Cough & Cold',
    slug: 'cough-cold',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 30,
  },
  {
    id: 'cat_diabetes',
    parentId: 'cat_healthcare',
    name: 'Diabetes Care',
    slug: 'diabetes-care',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 40,
  },
  {
    id: 'cat_cardiac',
    parentId: 'cat_healthcare',
    name: 'Cardiac & Blood Pressure',
    slug: 'cardiac-blood-pressure',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 50,
  },
  {
    id: 'cat_gastro',
    parentId: 'cat_healthcare',
    name: 'Gastrointestinal',
    slug: 'gastrointestinal',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 60,
  },
  {
    id: 'cat_dermatology',
    parentId: 'cat_healthcare',
    name: 'Dermatology',
    slug: 'dermatology',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 70,
  },
  {
    id: 'cat_vitamins',
    parentId: 'cat_healthcare',
    name: 'Vitamins & Supplements',
    slug: 'vitamins-supplements',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 80,
  },
  {
    id: 'cat_neurology',
    parentId: 'cat_healthcare',
    name: 'Neurology',
    slug: 'neurology',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 90,
  },
  {
    id: 'cat_respiratory',
    parentId: 'cat_healthcare',
    name: 'Respiratory',
    slug: 'respiratory',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 100,
  },
  {
    id: 'cat_eye_ear',
    parentId: 'cat_healthcare',
    name: 'Eye & Ear Care',
    slug: 'eye-ear-care',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 110,
  },
  {
    id: 'cat_first_aid',
    parentId: 'cat_healthcare',
    name: 'First Aid',
    slug: 'first-aid',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 120,
  },
  {
    id: 'cat_womens_health',
    parentId: 'cat_healthcare',
    name: "Women's Health",
    slug: 'womens-health',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 130,
  },
  {
    id: 'cat_child_health',
    parentId: 'cat_healthcare',
    name: 'Child Health',
    slug: 'child-health',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 140,
  },
  {
    id: 'cat_orthopaedic',
    parentId: 'cat_healthcare',
    name: 'Orthopaedic',
    slug: 'orthopaedic',
    status: MEDICINE_CATEGORY_STATUS.ACTIVE,
    sortOrder: 150,
  },
]

export function buildCategoryIndex(categories = MEDICINE_CATEGORIES) {
  return Object.fromEntries(categories.map((row) => [row.id, row]))
}

export function getActiveCategories(categories = MEDICINE_CATEGORIES) {
  return categories
    .filter((row) => row.status === MEDICINE_CATEGORY_STATUS.ACTIVE)
    .sort((left, right) => left.sortOrder - right.sortOrder)
}

export function getChildCategories(parentId, categories = MEDICINE_CATEGORIES) {
  return getActiveCategories(categories).filter((row) => row.parentId === parentId)
}

export function getRootCategories(categories = MEDICINE_CATEGORIES) {
  return getChildCategories(null, categories)
}

export function getDescendantCategoryIds(categoryId, categories = MEDICINE_CATEGORIES) {
  if (!categoryId) return []
  const ids = [categoryId]
  const children = categories.filter((row) => row.parentId === categoryId)
  for (const child of children) {
    ids.push(...getDescendantCategoryIds(child.id, categories))
  }
  return ids
}

export function buildCategoryBreadcrumb(categoryId, categories = MEDICINE_CATEGORIES) {
  if (!categoryId) return []
  const index = buildCategoryIndex(categories)
  const trail = []
  let current = index[categoryId]
  while (current) {
    trail.unshift(current)
    current = current.parentId ? index[current.parentId] : null
  }
  return trail
}
