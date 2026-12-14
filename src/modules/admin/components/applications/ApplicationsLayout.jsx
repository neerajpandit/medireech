import { Outlet } from 'react-router-dom'
import { ApplicationsProvider } from '../../context/ApplicationsProvider'

export function ApplicationsLayout() {
  return (
    <ApplicationsProvider>
      <Outlet />
    </ApplicationsProvider>
  )
}
