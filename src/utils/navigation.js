export function filterNavigation(items, role) {
  return items.reduce((visible, item) => {
    if (item.roles && !item.roles.includes(role)) return visible

    const children = item.children ? filterNavigation(item.children, role) : undefined
    if (item.children && children.length === 0) return visible

    visible.push({ ...item, children })
    return visible
  }, [])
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
