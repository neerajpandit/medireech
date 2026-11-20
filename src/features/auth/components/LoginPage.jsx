import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useDispatch } from 'react-redux'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { BrandMark } from '../../../components/layout/BrandMark'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner'
import { useAuth, useAuthStatus } from '../../../hooks/useAuth'
import { homePathForRole, routePaths } from '../../../routes/routePaths'
import { login } from '../authSlice'

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your username or email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuth()
  const status = useAuthStatus()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  })

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Checking session" />
      </div>
    )
  }

  if (user) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }

  const onSubmit = async ({ identifier, password }) => {
    const result = await dispatch(login({ identifier, password }))
    if (login.fulfilled.match(result)) {
      toast.success('Signed in')
      const from = typeof location.state?.from === 'string' ? location.state.from : null
      navigate(from || homePathForRole(result.payload.role), { replace: true })
      return
    }

    toast.error(result.payload || 'Unable to sign in')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <BrandMark area="Pharmacy and admin" />
        <Card title="Sign in" description="Use your username or email and password.">
          {location.state?.registered ? (
            <div className="mb-4 rounded-lg border border-primary/20 bg-mint px-3 py-2 text-sm text-ink">
              Pharmacy registration submitted. Sign in after an admin reviews the application.
            </div>
          ) : null}
          <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="Username or email"
              autoComplete="username"
              error={errors.identifier?.message}
              required
              {...register('identifier')}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              error={errors.password?.message}
              required
              {...register('password')}
            />
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign in
            </Button>
          </form>
          <p className="mt-4 text-sm text-muted">
            Pharmacy owner?{' '}
            <Link className="font-medium text-primary hover:underline" to={routePaths.register}>
              Register your pharmacy
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
