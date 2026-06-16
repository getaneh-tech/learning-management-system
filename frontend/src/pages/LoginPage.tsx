import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { useAppSelector } from '../app/hooks'
import { useLoginMutation } from '../app/api'
import { selectAuthToken } from '../features/auth/authSlice'
import { getErrorMessage } from '../lib/errors'
import { loginSchema, toFieldErrors } from '../lib/validation'

export function LoginPage() {
  const token = useAppSelector(selectAuthToken)
  const navigate = useNavigate()
  const [login, { isLoading }] = useLoginMutation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')

  if (token) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setServerError('')

    const result = loginSchema.safeParse(form)
    if (!result.success) {
      setErrors(toFieldErrors(result.error))
      return
    }

    setErrors({})
    try {
      await login(result.data).unwrap()
      navigate('/dashboard')
    } catch (error) {
      setServerError(getErrorMessage(error, 'Unable to sign in.'))
    }
  }

  return (
    <div className="grid min-h-screen gap-6 p-4 md:grid-cols-[1.15fr_0.85fr] md:p-6">
      <section className="panel relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.12),_transparent_28%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-blue-300">LMS Flux</p>
            <h1 className="mt-4 max-w-xl text-4xl font-black tracking-tight text-white md:text-6xl">
              Teach, learn, and manage every course from one polished workspace.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
              Instructors can build courses, publish lessons, and manage enrollments while students
              explore content in a clean, mobile-friendly learning experience.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              ['Courses', 'Create and organize lessons'],
              ['Enrollments', 'One-click student access'],
              ['Dashboard', 'Track activity in real time'],
            ].map(([title, description]) => (
              <div key={title} className="rounded-3xl border border-white/10 bg-slate-800 p-4">
                <p className="text-sm font-bold text-white">{title}</p>
                <p className="mt-2 text-sm text-slate-300">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel flex flex-col justify-center">
        <div className="mx-auto w-full max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-300">Welcome back</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white">Sign in to LMS Flux</h2>
          <p className="mt-2 text-sm text-slate-300">Use your instructor or student account to continue.</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                className="field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
              {errors.email ? <p className="mt-2 text-sm text-rose-300">{errors.email}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="field"
                placeholder="Enter your password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              />
              {errors.password ? <p className="mt-2 text-sm text-rose-300">{errors.password}</p> : null}
            </div>

            {serverError ? (
              <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {serverError}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3.5 text-sm font-extrabold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-300">
            New here?{' '}
            <Link to="/register" className="font-semibold text-blue-300 hover:text-blue-200">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
