import { useEffect, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { FIXED_LOGIN } from '../config/fixedAuth'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const location = useLocation()

  const invalidLoggedInUser =
    user != null && user !== FIXED_LOGIN.username

  useEffect(() => {
    if (invalidLoggedInUser) logout()
  }, [invalidLoggedInUser, logout])

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (invalidLoggedInUser) {
    return null
  }

  return children
}
