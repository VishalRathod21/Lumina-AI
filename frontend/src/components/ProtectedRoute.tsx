import React from 'react'
import { Outlet } from 'react-router-dom'

interface ProtectedRouteProps {
  children?: React.ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  // Authentication check bypassed for free navigation
  return children ? <>{children}</> : <Outlet />
}
