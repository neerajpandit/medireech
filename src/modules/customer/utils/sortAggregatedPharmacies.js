/**
 * Re-sort merged list results when the customer changes discovery sort on the web.
 * Default "recommended" order comes from aggregatePharmacyAvailability.
 */
export function sortAggregatedPharmacies(pharmacies, sortBy) {
  if (!pharmacies?.length || sortBy === 'recommended') {
    return pharmacies || []
  }

  const copy = [...pharmacies]

  if (sortBy === 'distance') {
    copy.sort(
      (left, right) =>
        (left.distanceKm ?? Number.POSITIVE_INFINITY) - (right.distanceKm ?? Number.POSITIVE_INFINITY) ||
        right.matchedCount - left.matchedCount,
    )
    return copy
  }

  if (sortBy === 'discount') {
    copy.sort((left, right) => {
      const leftDiscount = left.bestDiscountPercentage ?? left.discountPercentage ?? -1
      const rightDiscount = right.bestDiscountPercentage ?? right.discountPercentage ?? -1
      if (rightDiscount !== leftDiscount) return rightDiscount - leftDiscount
      return (left.distanceKm ?? 999) - (right.distanceKm ?? 999)
    })
    return copy
  }

  if (sortBy === 'availability') {
    copy.sort(
      (left, right) =>
        right.matchedCount - left.matchedCount ||
        (left.distanceKm ?? 999) - (right.distanceKm ?? 999),
    )
    return copy
  }

  return copy
}