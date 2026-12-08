import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ children, requiredRole }) {
  const location = useLocation()
  const { token, role } = useAuth()

  if (!token) {
    return <Navigate to="/" state={{ from: location }} replace />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute