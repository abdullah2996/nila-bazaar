import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap'
import PageBanner from '../components/PageBanner'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { ordersApi } from '../api'
import { errorMessage } from '../api/client'
import { money } from '../utils/format'

const deliveryCities = ['Karachi', 'Lahore', 'Islamabad', 'Multan', 'Peshawar', 'Quetta']

const paymentInfo = {
  cod: 'You will pay the rider in cash when the parcel arrives.',
  jazz: 'Send the amount to 0300-1234567 and keep the receipt ready.',
  easy: 'Send the amount to 0345-1234567 and keep the receipt ready.',
}

function Checkout() {
  const { user } = useAuth()
  const { cart, coupon, afterOrder } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: user?.name ?? '', phone: user?.phone ?? '', address: '', city: '', zip: '',
    payment: 'cod', cardNumber: '', expiry: '', cvv: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    // quick checks here; the backend checks everything again
    if (form.name.trim().length < 3) return setError('Enter your full name')
    if (!/^03[0-9]{2}-?[0-9]{7}$/.test(form.phone)) return setError('Phone must look like 0300-1234567')
    if (form.address.trim().length < 5) return setError('Enter your street address')
    if (!form.city) return setError('Select a city')
    if (form.zip && !/^[0-9]{5}$/.test(form.zip)) return setError('Postal code must be 5 digits')
    if (form.payment === 'card') {
      if (form.cardNumber.replace(/\s/g, '').length !== 16) return setError('Card number must be 16 digits')
      if (!/^[0-9]{2}\/[0-9]{2}$/.test(form.expiry)) return setError('Expiry must look like 08/28')
      if (!/^[0-9]{3}$/.test(form.cvv)) return setError('CVV must be 3 digits')
    }
    setError('')
    setBusy(true)
    try {
      // card details are only checked here, they are never sent to the server
      const order = await ordersApi.create({
        name: form.name.trim(),
        phone: form.phone,
        address: form.address.trim(),
        city: form.city,
        zip: form.zip || undefined,
        payment: form.payment,
        coupon: coupon || undefined,
      })
      afterOrder()
      navigate(`/order-success/${order.id}`)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  if (cart.items.length === 0) {
    return (
      <Container className="py-5">
        <Alert variant="info">Your cart is empty. <Alert.Link as={Link} to="/shop">Go shopping</Alert.Link></Alert>
      </Container>
    )
  }

  return (
    <>
      <PageBanner title="Checkout" subtitle="Almost done. Tell us where to send your order." />
      <Container className="py-4">
        <Form onSubmit={handleSubmit}>
          <Row className="g-4">
            <Col lg={8}>
              {error && <Alert variant="danger">{error}</Alert>}
              <Card className="mb-4">
                <Card.Body>
                  <h5>1. Delivery details</h5>
                  <Row className="g-3">
                    <Col md={6}><Form.Label>Full name</Form.Label><Form.Control name="name" value={form.name} onChange={handleChange} /></Col>
                    <Col md={6}><Form.Label>Phone</Form.Label><Form.Control name="phone" placeholder="03XX-XXXXXXX" value={form.phone} onChange={handleChange} /></Col>
                    <Col xs={12}><Form.Label>Street address</Form.Label><Form.Control name="address" placeholder="House no, street, area" value={form.address} onChange={handleChange} /></Col>
                    <Col md={6}>
                      <Form.Label>City</Form.Label>
                      <Form.Select name="city" value={form.city} onChange={handleChange}>
                        <option value="">Select city</option>
                        {deliveryCities.map((c) => <option key={c}>{c}</option>)}
                      </Form.Select>
                    </Col>
                    <Col md={6}><Form.Label>Postal code</Form.Label><Form.Control name="zip" placeholder="75500" value={form.zip} onChange={handleChange} /></Col>
                  </Row>
                </Card.Body>
              </Card>

              <Card>
                <Card.Body>
                  <h5>2. Payment method</h5>
                  {[['cod', 'Cash on delivery'], ['jazz', 'JazzCash'], ['easy', 'EasyPaisa'], ['card', 'Debit / credit card']].map(([value, label]) => (
                    <Form.Check
                      key={value} type="radio" id={`pay-${value}`} name="payment" value={value}
                      label={label} checked={form.payment === value} onChange={handleChange} className="mb-1"
                    />
                  ))}
                  {form.payment !== 'card' ? (
                    <Alert variant="light" className="mt-3 mb-0">{paymentInfo[form.payment]}</Alert>
                  ) : (
                    <Row className="g-3 mt-1">
                      <Col md={6}><Form.Label>Card number</Form.Label><Form.Control name="cardNumber" placeholder="1234 5678 9012 3456" value={form.cardNumber} onChange={handleChange} /></Col>
                      <Col md={3}><Form.Label>Expiry</Form.Label><Form.Control name="expiry" placeholder="MM/YY" value={form.expiry} onChange={handleChange} /></Col>
                      <Col md={3}><Form.Label>CVV</Form.Label><Form.Control type="password" name="cvv" maxLength={3} placeholder="123" value={form.cvv} onChange={handleChange} /></Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>
            </Col>

            <Col lg={4}>
              <Card>
                <Card.Body>
                  <h5>Your order</h5>
                  {cart.items.map((item) => (
                    <div key={item.productId} className="d-flex justify-content-between small mb-1">
                      <span>{item.emoji} {item.name} × {item.quantity}</span>
                      <span>{money(item.lineTotal)}</span>
                    </div>
                  ))}
                  <hr />
                  <div className="d-flex justify-content-between"><span>Subtotal</span><span>{money(cart.subtotal)}</span></div>
                  <div className="d-flex justify-content-between"><span>Discount</span><span>{money(cart.discount)}</span></div>
                  <div className="d-flex justify-content-between"><span>Delivery</span><span>{cart.delivery === 0 ? 'Free' : money(cart.delivery)}</span></div>
                  <div className="d-flex justify-content-between fs-5 my-2"><b>Total</b><b>{money(cart.total)}</b></div>
                  <Button type="submit" variant="primary" className="w-100 mb-2" disabled={busy}>
                    {busy ? 'Placing order...' : 'Place order'}
                  </Button>
                  <Button as={Link} to="/cart" variant="outline-secondary" className="w-100">Back to cart</Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Form>
      </Container>
    </>
  )
}

export default Checkout
