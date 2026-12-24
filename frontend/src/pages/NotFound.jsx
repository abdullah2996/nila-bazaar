import { Link } from 'react-router-dom'
import { Container, Button } from 'react-bootstrap'

function NotFound() {
  return (
    <Container className="py-5 text-center">
      <div className="display-1">🧭</div>
      <h2>Page not found</h2>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Button as={Link} to="/" variant="primary">Go home</Button>
    </Container>
  )
}

export default NotFound
