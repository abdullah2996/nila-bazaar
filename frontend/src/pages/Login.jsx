import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Form, Button, Alert, Card } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { useNotice } from '../context/NoticeContext'
import { errorMessage } from '../api/client'

const demoAccounts = [
  { label: 'Customer', email: 'customer@nilabazaar.pk', password: 'Customer@12345' },
  { label: 'Seller', email: 'seller@nilabazaar.pk', password: 'Seller@12345' },
  { label: 'Admin', email: 'admin@nilabazaar.pk', password: 'Admin@12345' },
]

function Login() {
  const { login } = useAuth()
  const { notify } = useNotice()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email')
    if (password.length < 6) return setError('Password must be at least 6 characters')
    setError('')
    setBusy(true)
    try {
      const user = await login(email, password)
      notify(`Welcome back, ${user.name}!`)
      // go back to the page the user wanted before being sent to login
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Container className="py-5">
      <Row className="g-4 align-items-center justify-content-center">
        <Col md={5} className="text-center">
          <div className="display-1">🏺</div>
          <h2>Welcome back</h2>
          <p className="text-muted">Your cart and saved details are waiting for you.</p>
        </Col>
        <Col md={6} lg={5}>
          <Card>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <h3>Log in</h3>
                <p>New here? <Link to="/signup">Create an account</Link></p>
                <Alert variant="info" className="small">
                  Demo accounts (click to fill):<br />
                  {demoAccounts.map((a) => (
                    <Button key={a.label} size="sm" variant="outline-primary" className="me-1 mt-1"
                      onClick={() => { setEmail(a.email); setPassword(a.password) }}>
                      {a.label}
                    </Button>
                  ))}
                </Alert>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form.Label>Email</Form.Label>
                <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mb-3" />
                <Form.Label>Password</Form.Label>
                <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mb-3" />
                <Button type="submit" variant="primary" className="w-100" disabled={busy}>
                  {busy ? 'Logging in...' : 'Log in'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default Login
