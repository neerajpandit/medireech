import { useSelector } from 'react-redux'

export function useAuth() {
  return useSelector((state) => state.auth.user)
}

export function useAuthStatus() {
  return useSelector((state) => state.auth.status)
}
<<<<<<< HEAD
=======

export function useAuthError() {
  return useSelector((state) => state.auth.error)
}
>>>>>>> origin/feature/frontend-integration
