export function isSectionNavigation(items) {
  return Boolean(items?.length && items[0].sectionLabel && Array.isArray(items[0].items))
}

export function filterFlatNavigation(items, role) {
  return items.reduce((visible, item) => {
    if (item.roles && !item.roles.includes(role)) return visible

    const children = item.children ? filterFlatNavigation(item.children, role) : undefined
    if (item.children && children.length === 0) return visible

    visible.push({ ...item, children })
    return visible
  }, [])
}

export function filterNavigation(items, role) {
  if (isSectionNavigation(items)) {
    return items
      .map((section) => ({
        ...section,
        items: filterFlatNavigation(section.items, role),
      }))
      .filter((section) => section.items.length > 0)
  }

  return filterFlatNavigation(items, role)
}

export function isPathActive(pathname, to, end = true) {
  if (!to) return false
  if (end) return pathname === to
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function childIsActive(children, pathname) {
  if (!children?.length) return false
  return children.some((child) => {
    if (isPathActive(pathname, child.to, child.end !== false)) return true
    return childIsActive(child.children, pathname)
  })
}

export function flattenNavigationItems(items) {
  if (isSectionNavigation(items)) {
    return items.flatMap((section) => section.items)
  }
  return items
}
