import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'

import { useAppDispatch, useAppSelector } from '../app/hooks'
import { useLogoutMutation } from '../app/api'
import { clearCredentials, selectCurrentUser, selectRefreshToken } from '../features/auth/authSlice'

const baseLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/courses', label: 'Courses' },
  { to: '/my-courses', label: 'My Courses' },
  { to: '/profile', label: 'Profile' },
]

const instructorLinks = [{ to: '/instructor', label: 'Instructor Studio' }]

export function Layout() {
  const user = useAppSelector(selectCurrentUser)
  const refreshToken = useAppSelector(selectRefreshToken)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navLinks = useMemo(
    () => [...baseLinks, ...(user?.role === 'instructor' ? instructorLinks : [])],
    [user?.role],
  )

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await logout(refreshToken).unwrap()
      }
    } finally {
      dispatch(clearCredentials())
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden text-slate-100">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600" />
      <div className="absolute left-[-8rem] top-24 -z-10 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute right-[-7rem] top-48 -z-10 h-72 w-72 rounded-full bg-emerald-500/8 blur-3xl" />

      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 flex-col border-r bg-slate-700/80 bg-slate-900/75 px-5 py-6 shadow-[inset_-1px_0_0_rgba(255,255,255,0.04),0_0_80px_rgba(59,130,246,0.08)] backdrop-blur-2xl lg:flex">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-blue-300">LMS Flux</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-white">Learning Studio</h1>
            <p className="mt-2 text-sm text-slate-300">Instructor-led courses, students, lessons, and enrollments in one place.</p>
          </div>

          <nav className="space-y-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  [
                    'flex items-center rounded-2xl px-4 py-3 text-sm font-semibold transition',
                    isActive
                      ? 'bg-blue-500/15 text-blue-100 ring-1 ring-blue-300/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto rounded-3xl border border-slate-700/70 bg-slate-800 p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-300">Signed in as</p>
            <p className="mt-2 text-base font-bold text-white">{user?.full_name}</p>
            <p className="text-sm text-slate-300">{user?.email}</p>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="mt-4 w-full rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-slate-700/70 bg-slate-700/90 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3 px-4 py-4 md:px-6">
              <div className="flex items-center gap-3 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileOpen((value) => !value)}
                  className="rounded-2xl border border-slate-700/70 bg-slate-800 px-4 py-3 text-sm font-semibold text-white"
                >
                  Menu
                </button>
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-blue-300">LMS Flux</p>
                  <p className="text-lg font-bold text-white">Learning Studio</p>
                </div>
              </div>

              <div className="hidden lg:block">
                <p className="text-xs uppercase tracking-[0.3em] text-blue-300">Learning Management System</p>
                <p className="text-lg font-bold text-white">Modern dashboard for courses, lessons, and enrollments</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-full border border-slate-700/70 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-300">
                  {user?.role}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-2xl border border-slate-700/70 bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700/80"
                >
                  Logout
                </button>
              </div>
            </div>
          </header>

          {mobileOpen ? (
            <div className="border-b border-slate-700/70 bg-slate-900/95 px-4 py-4 lg:hidden">
              <nav className="space-y-2">
                {navLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      [
                        'block rounded-2xl px-4 py-3 text-sm font-semibold transition',
                        isActive
                          ? 'bg-blue-500/15 text-blue-100 ring-1 ring-blue-300/30'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white',
                      ].join(' ')
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          ) : null}

          <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
