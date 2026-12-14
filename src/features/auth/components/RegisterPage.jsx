import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { BrandMark } from '../../../components/layout/BrandMark'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner'
import { useAuth, useAuthStatus } from '../../../hooks/useAuth'
import { homePathForRole, routePaths } from '../../../routes/routePaths'
import { pharmacyApi } from '../../../services/pharmacyApi'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const mobileRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/
const pinRegex = /^[1-9][0-9]{5}$/
const usernameRegex = /^[a-z0-9._-]+$/
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/
const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/

const WEEK_DAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
]

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Username must be at least 3 characters')
      .max(40)
      .regex(usernameRegex, 'Use lowercase letters, numbers, dots, underscores, or hyphens'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    mobileNumber: z.string().trim().regex(mobileRegex, 'Enter a valid Indian mobile number'),
    ownerEmail: z
      .string()
      .trim()
      .refine((value) => value === '' || emailRegex.test(value), 'Enter a valid email'),
    pharmacyName: z.string().trim().min(2, 'Pharmacy name is required').max(160),
    registrationNumber: z.string().trim().min(2, 'Registration number is required').max(80),
    drugLicenseNumber: z.string().trim().min(2, 'Drug licence number is required').max(80),
    gstNumber: z
      .string()
      .trim()
      .toUpperCase()
      .refine((value) => value === '' || gstRegex.test(value), 'Enter a valid GST number'),
    phone: z.string().trim().regex(mobileRegex, 'Enter a valid Indian mobile number'),
    pharmacyEmail: z.string().trim().email('Enter a valid pharmacy email'),
    addressLine: z.string().trim().min(3, 'Address is required').max(300),
    landmark: z.string().trim().max(120).optional().or(z.literal('')),
    city: z.string().trim().min(2, 'City is required').max(80),
    district: z.string().trim().min(2, 'District is required').max(80),
    state: z.string().trim().min(2, 'State is required').max(80),
    pincode: z.string().trim().regex(pinRegex, 'Enter a valid 6-digit PIN code'),
    longitude: z.preprocess(
      (value) => (value === '' || value == null ? undefined : Number(value)),
      z.number({ error: 'Latitude and longitude are required' }).min(-180).max(180),
    ),
    latitude: z.preprocess(
      (value) => (value === '' || value == null ? undefined : Number(value)),
      z.number({ error: 'Latitude and longitude are required' }).min(-90).max(90),
    ),
    hours: z.record(
      z.string(),
      z.object({
        isClosed: z.boolean(),
        opensAt: z.string(),
        closesAt: z.string(),
      }),
    ),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .superRefine((values, context) => {
    WEEK_DAYS.forEach((day) => {
      const hours = values.hours?.[String(day.value)]
      if (!hours || hours.isClosed) return
      if (!timeRegex.test(hours.opensAt) || !timeRegex.test(hours.closesAt)) {
        context.addIssue({
          code: 'custom',
          path: ['hours', String(day.value), 'opensAt'],
          message: `${day.label}: enter opening and closing times as HH:MM`,
        })
      }
    })
  })

const defaultHours = Object.fromEntries(
  WEEK_DAYS.map((day) => [
    String(day.value),
    {
      isClosed: day.value === 0,
      opensAt: '09:00',
      closesAt: '21:00',
    },
  ]),
)

function HoursFields({ form }) {
  const hours = form.watch('hours')

  return (
    <div className="space-y-3">
      {WEEK_DAYS.map((day) => {
        const closed = hours?.[day.value]?.isClosed
        return (
          <div key={day.value} className="grid items-end gap-3 sm:grid-cols-[8rem_6rem_1fr_1fr]">
            <p className="text-sm font-medium text-ink">{day.label}</p>
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" {...form.register(`hours.${day.value}.isClosed`)} />
              Closed
            </label>
            <Input
              label="Opens"
              type="time"
              disabled={closed}
              error={form.formState.errors.hours?.[day.value]?.opensAt?.message}
              {...form.register(`hours.${day.value}.opensAt`)}
            />
            <Input
              label="Closes"
              type="time"
              disabled={closed}
              error={form.formState.errors.hours?.[day.value]?.closesAt?.message}
              {...form.register(`hours.${day.value}.closesAt`)}
            />
          </div>
        )
      })}
    </div>
  )
}

function buildRegisterPayload(values) {
  const owner = {
    fullName: values.fullName.trim(),
    username: values.username.trim().toLowerCase(),
    password: values.password,
    mobileNumber: values.mobileNumber.trim(),
  }

  if (values.ownerEmail) {
    owner.email = values.ownerEmail.trim()
  }

  const address = {
    addressLine: values.addressLine.trim(),
    city: values.city.trim(),
    district: values.district.trim(),
    state: values.state.trim(),
    pincode: values.pincode.trim(),
    country: 'India',
  }

  if (values.landmark) {
    address.landmark = values.landmark.trim()
  }

  const pharmacy = {
    pharmacyName: values.pharmacyName.trim(),
    registrationNumber: values.registrationNumber.trim(),
    drugLicenseNumber: values.drugLicenseNumber.trim(),
    phone: values.phone.trim(),
    email: values.pharmacyEmail.trim(),
    address,
    location: {
      longitude: Number(values.longitude),
      latitude: Number(values.latitude),
    },
    openingHours: WEEK_DAYS.map((day) => {
      const hours = values.hours[String(day.value)]
      if (hours.isClosed) {
        return { dayOfWeek: day.value, isClosed: true }
      }
      return {
        dayOfWeek: day.value,
        opensAt: hours.opensAt,
        closesAt: hours.closesAt,
        isClosed: false,
      }
    }),
  }

  if (values.gstNumber) {
    pharmacy.gstNumber = values.gstNumber.trim().toUpperCase()
  }

  return { owner, pharmacy }
}

export function RegisterPage() {
  const navigate = useNavigate()
  const user = useAuth()
  const status = useAuthStatus()
  const [locationError, setLocationError] = useState(null)
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      username: '',
      password: '',
      confirmPassword: '',
      mobileNumber: '',
      ownerEmail: '',
      pharmacyName: '',
      registrationNumber: '',
      drugLicenseNumber: '',
      gstNumber: '',
      phone: '',
      pharmacyEmail: '',
      addressLine: '',
      landmark: '',
      city: '',
      district: '',
      state: '',
      pincode: '',
      longitude: '',
      latitude: '',
      hours: defaultHours,
    },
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

  const useBrowserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('This browser cannot share a location.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setValue('latitude', position.coords.latitude, { shouldValidate: true })
        form.setValue('longitude', position.coords.longitude, { shouldValidate: true })
        setLocationError(null)
      },
      () => {
        setLocationError('Location could not be read. Enter latitude and longitude manually.')
      },
    )
  }

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await pharmacyApi.register(buildRegisterPayload(values))
      toast.success('Pharmacy registration submitted')
      navigate(routePaths.login, { replace: true, state: { registered: true } })
    } catch (error) {
      toast.error(error.message || 'Unable to submit registration')
    }
  })

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-3xl space-y-6">
        <BrandMark area="Pharmacy registration" />
        <Card
          title="Register your pharmacy"
          description="Submit owner and pharmacy details. An admin reviews the application before the pharmacy can operate."
        >
          <form className="space-y-8" noValidate onSubmit={onSubmit}>
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-ink">Owner account</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Full name" required error={form.formState.errors.fullName?.message} {...form.register('fullName')} />
                <Input label="Username" required error={form.formState.errors.username?.message} {...form.register('username')} />
                <Input
                  label="Password"
                  type="password"
                  required
                  error={form.formState.errors.password?.message}
                  {...form.register('password')}
                />
                <Input
                  label="Confirm password"
                  type="password"
                  required
                  error={form.formState.errors.confirmPassword?.message}
                  {...form.register('confirmPassword')}
                />
                <Input
                  label="Mobile number"
                  required
                  error={form.formState.errors.mobileNumber?.message}
                  {...form.register('mobileNumber')}
                />
                <Input
                  label="Owner email"
                  type="email"
                  error={form.formState.errors.ownerEmail?.message}
                  {...form.register('ownerEmail')}
                />
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-ink">Pharmacy details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Pharmacy name"
                  required
                  error={form.formState.errors.pharmacyName?.message}
                  {...form.register('pharmacyName')}
                />
                <Input
                  label="Registration number"
                  required
                  error={form.formState.errors.registrationNumber?.message}
                  {...form.register('registrationNumber')}
                />
                <Input
                  label="Drug licence number"
                  required
                  error={form.formState.errors.drugLicenseNumber?.message}
                  {...form.register('drugLicenseNumber')}
                />
                <Input label="GST number" error={form.formState.errors.gstNumber?.message} {...form.register('gstNumber')} />
                <Input label="Pharmacy phone" required error={form.formState.errors.phone?.message} {...form.register('phone')} />
                <Input
                  label="Pharmacy email"
                  type="email"
                  required
                  error={form.formState.errors.pharmacyEmail?.message}
                  {...form.register('pharmacyEmail')}
                />
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-ink">Address</h3>
              <Input
                label="Address line"
                required
                error={form.formState.errors.addressLine?.message}
                {...form.register('addressLine')}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Landmark" error={form.formState.errors.landmark?.message} {...form.register('landmark')} />
                <Input label="City" required error={form.formState.errors.city?.message} {...form.register('city')} />
                <Input label="District" required error={form.formState.errors.district?.message} {...form.register('district')} />
                <Input label="State" required error={form.formState.errors.state?.message} {...form.register('state')} />
                <Input label="PIN code" required error={form.formState.errors.pincode?.message} {...form.register('pincode')} />
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-ink">Location</h3>
                <Button type="button" variant="outline" size="sm" onClick={useBrowserLocation}>
                  Use my location
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Latitude"
                  type="number"
                  step="any"
                  required
                  error={form.formState.errors.latitude?.message}
                  {...form.register('latitude')}
                />
                <Input
                  label="Longitude"
                  type="number"
                  step="any"
                  required
                  error={form.formState.errors.longitude?.message}
                  {...form.register('longitude')}
                />
              </div>
              {locationError ? <p className="text-sm text-danger">{locationError}</p> : null}
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-ink">Opening hours</h3>
              <HoursFields form={form} />
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">
                Already registered?{' '}
                <Link className="font-medium text-primary hover:underline" to={routePaths.login}>
                  Sign in
                </Link>
              </p>
              <Button type="submit" loading={form.formState.isSubmitting}>
                Submit application
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
