import { Navigate, useLocation } from 'react-router-dom'
import { Alert, Container, Spinner } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'

// <ProtectedRoute roles={['seller', 'admin']}> ...page... </ProtectedRoute>
// not logged in -> login page. Wrong role -> a message.
function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <Container className="py-5 text-center"><Spinner animation="border" /></Container>
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          Your account type (<b>{user.role}</b>) cannot open this page. This page is for: {roles.join(', ')}.
        </Alert>
      </Container>
    )
  }
  return children
}

export default ProtectedRoute
