import { Outlet } from 'react-router-dom'
import { SettingsProvider } from '../../context/SettingsProvider'

export function SettingsLayout() {
  return (
    <SettingsProvider>
      <Outlet />
    </SettingsProvider>
  )
}
