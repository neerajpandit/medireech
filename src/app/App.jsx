import { AppRoutes } from '../routes/AppRoutes'
import { AppProviders } from './providers/AppProviders'

export default function App() {
  return (
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  )
}
