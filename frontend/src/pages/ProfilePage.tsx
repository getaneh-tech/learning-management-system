import { useState, type FormEvent } from 'react'

import { useGetProfileQuery, useUpdateProfileMutation } from '../app/api'
import type { User } from '../lib/types'
import { getErrorMessage } from '../lib/errors'
import { profileSchema, toFieldErrors } from '../lib/validation'
import { LoadingScreen } from '../components/LoadingScreen'
import { SectionHeader } from '../components/SectionHeader'

function ProfileForm({ profile }: { profile: User }) {
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation()
  const [form, setForm] = useState({
    full_name: profile.full_name,
    email: profile.email,
    password: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')

    const result = profileSchema.safeParse(form)
    if (!result.success) {
      setErrors(toFieldErrors(result.error))
      return
    }

    setErrors({})

    try {
      await updateProfile({
        full_name: result.data.full_name,
        email: result.data.email,
        ...(result.data.password ? { password: result.data.password } : {}),
      }).unwrap()
      setMessage('Profile updated successfully.')
      setForm((current) => ({ ...current, password: '' }))
    } catch (submissionError) {
      setMessage(getErrorMessage(submissionError, 'Unable to update your profile.'))
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <div className="panel">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-300">Account summary</p>
        <div className="mt-4 rounded-3xl border border-white/10 bg-slate-800 p-5">
          <p className="text-sm text-slate-300">Role</p>
          <p className="mt-1 text-lg font-bold text-white">{profile.role}</p>
          <p className="mt-4 text-sm text-slate-300">Joined</p>
          <p className="mt-1 text-lg font-bold text-white">{new Date(profile.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="panel">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="profile-name">
              Full Name
            </label>
            <input
              id="profile-name"
              className="field"
              value={form.full_name}
              onChange={(event) => setForm((current) => ({ ...current, full_name: event.target.value }))}
            />
            {errors.full_name ? <p className="mt-2 text-sm text-rose-300">{errors.full_name}</p> : null}
          </div>

          <div>
            <label className="label" htmlFor="profile-email">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              className="field"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            />
            {errors.email ? <p className="mt-2 text-sm text-rose-300">{errors.email}</p> : null}
          </div>

          <div>
            <label className="label" htmlFor="profile-password">
              New Password
            </label>
            <input
              id="profile-password"
              type="password"
              className="field"
              placeholder="Leave blank to keep your current password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            />
            {errors.password ? <p className="mt-2 text-sm text-rose-300">{errors.password}</p> : null}
          </div>

          {message ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
              {message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 disabled:opacity-60"
          >
            {isSaving ? 'Saving profile...' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  )
}

export function ProfilePage() {
  const { data: profile, isLoading, error } = useGetProfileQuery()

  if (isLoading) {
    return <LoadingScreen label="Loading profile" />
  }

  if (error || !profile) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Unable to load your profile.</p>
        <p className="mt-2 text-sm text-slate-300">{getErrorMessage(error, 'Please refresh and try again.')}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SectionHeader
        eyebrow="Account"
        title="Profile management"
        description="Review your role, update your name or email, and change your password when needed."
      />
      <ProfileForm key={profile.id} profile={profile} />
    </div>
  )
}
