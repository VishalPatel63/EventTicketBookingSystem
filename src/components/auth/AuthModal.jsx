

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { Modal } from '../common/Modal'
import { getErrorMessage } from '../../utils/format'
import {
  LuUser,
  LuMail,
  LuLock,
  LuEye,
  LuEyeOff,
  LuSparkles,
} from 'react-icons/lu'

const UserIcon = <LuUser className="h-4 w-4" />
const MailIcon = <LuMail className="h-4 w-4" />
const LockIcon = <LuLock className="h-4 w-4" />
const EyeIcon = <LuEye className="h-4 w-4" />
const EyeOffIcon = <LuEyeOff className="h-4 w-4" />
const SparklesIcon = <LuSparkles className="h-5 w-5" />
function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: '', color: 'bg-slate-200' }

  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  const levels = [
    { label: 'Too short', color: 'bg-rose-500' },
    { label: 'Weak', color: 'bg-amber-500' },
    { label: 'Fair', color: 'bg-yellow-500' },
    { label: 'Good', color: 'bg-indigo-500' },
    { label: 'Strong', color: 'bg-emerald-500' },
  ]

  return { score, ...levels[score] }
}

const getInputClass = (hasError) =>
  `w-full rounded-xl border bg-slate-50/70 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10'
      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10'
  }`

export function AuthModal({ mode = 'login', onClose, onModeChange, onSubmit }) {
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState('')

  const isRegister = mode === 'register'

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
    mode: 'onBlur',
  })

  const watchedPassword = watch('password', '')
  const strength = getPasswordStrength(watchedPassword)
  useEffect(() => {
    reset({ name: '', email: '', password: '' })
    setServerError('')
    setShowPassword(false)
  }, [mode, reset])

  const onFormSubmit = async (data) => {
    setServerError('')

    try {
      await onSubmit({
        ...(isRegister ? { name: data.name.trim() } : {}),
        email: data.email.trim(),
        password: data.password,
      })

      toast.success(
        isRegister
          ? 'Account created! Welcome aboard.'
          : 'Welcome back! Signed in successfully.'
      )
    } catch (submitError) {
      const msg = getErrorMessage(submitError)
      setServerError(msg)
      toast.error(msg, { toastId: 'auth-error' })
    }
  }

  return (
    <Modal
      title={isRegister ? 'Create your account' : 'Welcome back'}
      onClose={onClose}
    >
      <div className="mb-5">
        <p className="text-xs leading-relaxed text-slate-500">
          {isRegister
            ? 'Join to book live concerts, sports, and theatre passes in seconds.'
            : 'Sign in to access your booked tickets and discover upcoming events.'}
        </p>

        <div className="mt-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onModeChange('login')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              !isRegister
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => onModeChange('register')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              isRegister
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Sign up
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit)} noValidate className="space-y-4">
        {isRegister && (
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Full Name
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                {UserIcon}
              </span>
              <input
                type="text"
                autoComplete="name"
                placeholder="e.g. Vishal Sharma"
                {...register('name', {
                  required: 'Full name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters',
                  },
                })}
                className={getInputClass(errors.name)}
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-xs font-semibold text-rose-600">
                {errors.name.message}
              </p>
            )}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Email Address
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
              {MailIcon}
            </span>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Please enter a valid email address',
                },
              })}
              className={getInputClass(errors.email)}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {errors.email.message}
            </p>
          )}
        </div>

{/* ___________________________________ */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Password
            </label>
            {isRegister && watchedPassword && (
              <span className="text-[11px] font-bold text-slate-500">
                {strength.label}
              </span>
            )}
          </div>

          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
              {LockIcon}
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder="At least 8 characters"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
              })}
              className={`${getInputClass(errors.password)} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-3 flex items-center text-slate-400 transition hover:text-slate-600"
            >
              {showPassword ? EyeOffIcon : EyeIcon}
            </button>
          </div>

          {isRegister && watchedPassword.length > 0 && (
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    strength.score >= step ? strength.color : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          )}

          {errors.password && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {errors.password.message}
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
          >
            {serverError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              <span>{isRegister ? 'Creating account...' : 'Signing in...'}</span>
            </>
          ) : (
            <>
              {isRegister && SparklesIcon}
              <span>{isRegister ? 'Create account' : 'Log in'}</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-5 border-t border-slate-100 pt-4 text-center">
        <button
          type="button"
          onClick={() => onModeChange(isRegister ? 'login' : 'register')}
          className="text-xs font-semibold text-slate-500 transition hover:text-slate-800"
        >
          {isRegister ? (
            <>
              Already have an account?{' '}
              <span className="font-bold text-indigo-600 hover:underline">
                Log in
              </span>
            </>
          ) : (
            <>
              New here?{' '}
              <span className="font-bold text-indigo-600 hover:underline">
                Create an account
              </span>
            </>
          )}
        </button>
      </div>
    </Modal>
  )
}