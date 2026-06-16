import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

import { useAppSelector } from '../app/hooks'
import { selectAuthToken } from '../features/auth/authSlice'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = useAppSelector(selectAuthToken)
  const location = useLocation()

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}
