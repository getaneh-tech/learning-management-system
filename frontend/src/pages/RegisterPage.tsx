import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { useAppSelector } from '../app/hooks'
import { useRegisterMutation } from '../app/api'
import { selectAuthToken } from '../features/auth/authSlice'
import type { Role } from '../lib/types'
import { getErrorMessage, getFieldErrors } from '../lib/errors'
import { registerSchema, toFieldErrors } from '../lib/validation'

export function RegisterPage() {
  const token = useAppSelector(selectAuthToken)
  const navigate = useNavigate()
  const [register, { isLoading }] = useRegisterMutation()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'student' as Role,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')

  if (token) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setServerError('')

    const result = registerSchema.safeParse(form)
    if (!result.success) {
      setErrors(toFieldErrors(result.error))
      return
    }

    setErrors({})
    try {
      await register(result.data).unwrap()
      navigate('/dashboard')
    } catch (error) {
      const backendErrors = getFieldErrors(error)
      if (Object.keys(backendErrors).length > 0) {
        setErrors(backendErrors)
        setServerError('Please fix the highlighted fields and try again.')
        return
      }

      setServerError(getErrorMessage(error, 'Unable to create your account.'))
    }
  }

  return (
    <div className="grid min-h-screen gap-6 p-4 md:grid-cols-[0.9fr_1.1fr] md:p-6">
      <section className="panel flex flex-col justify-center">
        <div className="mx-auto w-full max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-300">Create account</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white">Join the LMS platform</h2>
          <p className="mt-2 text-sm text-slate-300">Start as a student or instructor in a few seconds.</p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="register-name">
                Full Name
              </label>
              <input
                id="register-name"
                className="field"
                placeholder="Amina Ahmed"
                value={form.full_name}
                onChange={(event) => setForm((current) => ({ ...current, full_name: event.target.value }))}
              />
              {errors.full_name ? <p className="mt-2 text-sm text-rose-300">{errors.full_name}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="register-email">
                Email
              </label>
              <input
                id="register-email"
                type="email"
                className="field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
              {errors.email ? <p className="mt-2 text-sm text-rose-300">{errors.email}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="register-password">
                Password
              </label>
              <input
                id="register-password"
                type="password"
                className="field"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              />
              {errors.password ? <p className="mt-2 text-sm text-rose-300">{errors.password}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="register-role">
                Role
              </label>
              <select
                id="register-role"
                className="field"
                value={form.role}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    role: event.target.value as 'student' | 'instructor',
                  }))
                }
              >
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
              </select>
              {errors.role ? <p className="mt-2 text-sm text-rose-300">{errors.role}</p> : null}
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
              {isLoading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-300">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-blue-300 hover:text-blue-200">
              Sign in
            </Link>
          </p>
        </div>
      </section>

      <section className="panel relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_26%),radial-gradient(circle_at_bottom_left,_rgba(14,165,233,0.16),_transparent_24%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-blue-300">Why LMS Flux</p>
            <h1 className="mt-4 max-w-xl text-4xl font-black tracking-tight text-white md:text-6xl">
              Built for both creators and learners without the clutter.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
              Instructors can launch courses, attach lessons, and monitor enrollments. Students can
              browse, enroll, and continue learning in a clean mobile-first interface.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              ['Fast setup', 'JWT login, profile management, and secure session handling.'],
              ['Modern UI', 'Tailwind cards, responsive navigation, and polished states.'],
              ['Database ready', 'MySQL schema is created automatically through migrations.'],
              ['Dockerized', 'Frontend, backend, and database run with one compose command.'],
            ].map(([title, description]) => (
              <div key={title} className="rounded-3xl border border-white/10 bg-slate-800 p-4">
                <p className="text-sm font-bold text-white">{title}</p>
                <p className="mt-2 text-sm text-slate-300">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
