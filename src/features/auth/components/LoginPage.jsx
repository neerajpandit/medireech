<<<<<<< HEAD
=======
import { useState } from 'react'
>>>>>>> origin/feature/frontend-integration
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useDispatch } from 'react-redux'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
<<<<<<< HEAD
import { toast } from 'sonner'
import { z } from 'zod'
import { BrandMark } from '../../../components/layout/BrandMark'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
=======
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '../../../components/ui/Button'
>>>>>>> origin/feature/frontend-integration
import { Input } from '../../../components/ui/Input'
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner'
import { useAuth, useAuthStatus } from '../../../hooks/useAuth'
import { homePathForRole, routePaths } from '../../../routes/routePaths'
import { login } from '../authSlice'
<<<<<<< HEAD
=======
import './login-page.css'
>>>>>>> origin/feature/frontend-integration

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your username or email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

<<<<<<< HEAD
=======
function MediReachLogo() {
  return (
    <div className="login-brand" aria-label="MediReach">
      <span className="login-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 44 44" fill="none">
          <path d="M22 3.5c-9.5 0-17 7.3-17 16.3C5 30.4 22 41 22 41s17-10.6 17-21.2C39 10.8 31.5 3.5 22 3.5Z" fill="white" fillOpacity=".13" stroke="white" strokeWidth="1.7" />
          <path d="M22 12v20M12 22h20" stroke="white" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M9 29c6-1 10-5 14-11 3-4 7-6 12-6" stroke="#A7F3D0" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="login-brand-name">Medi<span>Reach</span></span>
    </div>
  )
}

function HealthcareArtwork() {
  return (
    <div className="login-art" aria-hidden="true">
      <div className="art-orbit art-orbit-one" />
      <div className="art-orbit art-orbit-two" />
      <div className="art-glow" />
      <div className="art-cross art-cross-one">+</div>
      <div className="art-cross art-cross-two">+</div>
      <div className="art-capsule"><span /><i /></div>
      <div className="art-leaf art-leaf-one" />
      <div className="art-leaf art-leaf-two" />
      <div className="art-dot art-dot-one" />
      <div className="art-dot art-dot-two" />
      <div className="art-dot art-dot-three" />
      <div className="art-glass-card">
        <span className="art-glass-icon"><CheckCircle2 size={18} /></span>
        <span><strong>Care, connected.</strong><small>Your pharmacy in sync</small></span>
        <span className="art-live-dot" />
      </div>
    </div>
  )
}

>>>>>>> origin/feature/frontend-integration
export function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuth()
  const status = useAuthStatus()
<<<<<<< HEAD
=======
  const [showPassword, setShowPassword] = useState(false)
>>>>>>> origin/feature/frontend-integration
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  })

  if (status === 'loading') {
<<<<<<< HEAD
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner label="Checking session" />
      </div>
    )
  }

  if (user) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }
=======
    return <div className="flex min-h-screen items-center justify-center bg-canvas"><LoadingSpinner label="Checking session" /></div>
  }

  if (user) return <Navigate to={homePathForRole(user.role)} replace />
>>>>>>> origin/feature/frontend-integration

  const onSubmit = async ({ identifier, password }) => {
    const result = await dispatch(login({ identifier, password }))
    if (login.fulfilled.match(result)) {
      toast.success('Signed in')
      const from = typeof location.state?.from === 'string' ? location.state.from : null
      navigate(from || homePathForRole(result.payload.role), { replace: true })
      return
    }
<<<<<<< HEAD

=======
>>>>>>> origin/feature/frontend-integration
    toast.error(result.payload || 'Unable to sign in')
  }

  return (
<<<<<<< HEAD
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
=======
    <main className="login-page">
      <section className="login-visual-panel">
        <div className="login-visual-noise" />
        <div className="login-visual-content">
          <MediReachLogo />
          <div className="login-hero-copy">
            <span className="login-eyebrow"><Sparkles size={14} /> PHARMACY MANAGEMENT, REIMAGINED</span>
            <h1>Better care starts<br />with <span>everything</span><br /><span>in reach.</span></h1>
            <p>One thoughtful workspace to manage your pharmacy, keep inventory moving, and make every interaction count.</p>
            <div className="login-benefits">
              <div><CheckCircle2 size={17} /> Smarter inventory control</div>
              <div><CheckCircle2 size={17} /> Connected pharmacy operations</div>
              <div><CheckCircle2 size={17} /> Care that keeps moving</div>
            </div>
          </div>
          <HealthcareArtwork />
          <div className="login-visual-footer"><span>YOUR PHARMACY, JUST AROUND THE CORNER.</span><span>BUILT FOR BETTER CARE <i>✳</i></span></div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand"><MediReachLogo /></div>
          <div className="login-form-heading">
            <span className="login-form-kicker">WELCOME BACK</span>
            <h2>Good to see you<span>.</span></h2>
            <p>Sign in to continue to your MediReach workspace.</p>
          </div>

          {location.state?.registered ? (
            <div className="login-registration-note"><CheckCircle2 size={18} /> Pharmacy registration submitted. Sign in after an admin reviews the application.</div>
          ) : null}

          <form className="login-form" noValidate onSubmit={handleSubmit(onSubmit)}>
            <div className="login-field-wrap">
              <label htmlFor="login-identifier">Username or email</label>
              <div className="login-input-shell">
                <Mail size={18} aria-hidden="true" />
                <Input id="login-identifier" aria-label="Username or email" placeholder="Enter your username or email" autoComplete="username" error={errors.identifier?.message} required className="login-input" {...register('identifier')} />
              </div>
            </div>
            <div className="login-field-wrap">
              <div className="login-label-row"><label htmlFor="login-password">Password</label><span><LockKeyhole size={12} /> SECURE SIGN IN</span></div>
              <div className="login-input-shell">
                <LockKeyhole size={18} aria-hidden="true" />
                <Input id="login-password" aria-label="Password" placeholder="Enter your password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" error={errors.password?.message} required className="login-input login-password-input" {...register('password')} />
                <button type="button" className="login-password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>
            <Button type="submit" className="login-submit" loading={isSubmitting}>Sign in to MediReach <ArrowRight size={17} /></Button>
          </form>

          <div className="login-divider"><span>NEW TO MEDIREACH?</span></div>
          <Link className="login-register-link" to={routePaths.register}>Register your pharmacy <ArrowRight size={16} /></Link>
          <div className="login-security-note"><ShieldCheck size={16} /><span>Your workspace is protected with secure authentication.</span></div>
        </div>
        <footer className="login-form-footer"><span>© {new Date().getFullYear()} MediReach</span><span>Smarter Pharmacy. Healthier Tomorrow.</span></footer>
      </section>
    </main>
>>>>>>> origin/feature/frontend-integration
  )
}
