import { Outlet } from 'react-router-dom'
import { CustomersProvider } from '../../context/CustomersProvider'

export function CustomersLayout() {
  return (
    <CustomersProvider>
      <Outlet />
    </CustomersProvider>
  )
}
