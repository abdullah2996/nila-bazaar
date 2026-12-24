import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Form, Button, Alert, Card } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { useNotice } from '../context/NoticeContext'
import { errorMessage } from '../api/client'

function Signup() {
  const { signup } = useAuth()
  const { notify } = useNotice()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'customer', terms: false })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.name.trim().length < 3) return setError('Full name must be at least 3 characters')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email')
    if (!/^03[0-9]{2}-?[0-9]{7}$/.test(form.phone)) return setError('Phone must look like 0300-1234567')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    if (form.password !== form.confirmPassword) return setError('Passwords do not match')
    if (!form.terms) return setError('Please accept the terms and conditions')
    setError('')
    setBusy(true)
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone,
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: form.role,
      })
      notify('Account created. Please log in.')
      navigate('/login')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Container className="py-5">
      <Row className="g-4 align-items-center justify-content-center">
        <Col md={5} className="text-center">
          <div className="display-1">🧵</div>
          <h2>Join Nila Bazaar</h2>
          <p className="text-muted">Save your cart, track orders and post reviews. Takes less than a minute.</p>
        </Col>
        <Col md={7} lg={6}>
          <Card>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <h3>Create your account</h3>
                <p>Already registered? <Link to="/login">Log in</Link></p>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form.Label>Full name</Form.Label>
                <Form.Control name="name" value={form.name} onChange={handleChange} placeholder="e.g. Ali Raza" className="mb-3" />
                <Row className="g-3 mb-3">
                  <Col md={6}><Form.Label>Email</Form.Label><Form.Control type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" /></Col>
                  <Col md={6}><Form.Label>Phone</Form.Label><Form.Control name="phone" value={form.phone} onChange={handleChange} placeholder="03XX-XXXXXXX" /></Col>
                </Row>
                <Row className="g-3 mb-3">
                  <Col md={6}><Form.Label>Password</Form.Label><Form.Control type="password" name="password" value={form.password} onChange={handleChange} /></Col>
                  <Col md={6}><Form.Label>Confirm password</Form.Label><Form.Control type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} /></Col>
                </Row>
                <Form.Label>I want to</Form.Label>
                <Form.Select name="role" value={form.role} onChange={handleChange} className="mb-3">
                  <option value="customer">Buy handmade products (customer)</option>
                  <option value="seller">Sell my crafts (seller)</option>
                </Form.Select>
                <Form.Check type="checkbox" id="terms" name="terms" label="I agree to the terms and conditions" checked={form.terms} onChange={handleChange} className="mb-3" />
                <Button type="submit" variant="primary" className="w-100" disabled={busy}>
                  {busy ? 'Creating account...' : 'Sign up'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default Signup
