import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Card, Button, Form, Alert, Modal, InputGroup } from 'react-bootstrap'
import PageBanner from '../components/PageBanner'
import { useCart } from '../context/CartContext'
import { useNotice } from '../context/NoticeContext'
import { errorMessage } from '../api/client'
import { money } from '../utils/format'

function Cart() {
  const { cart, coupon, setQty, removeItem, applyCoupon } = useCart()
  const { notify } = useNotice()
  const navigate = useNavigate()
  const [couponInput, setCouponInput] = useState('')
  const [couponMsg, setCouponMsg] = useState('')
  const [removeId, setRemoveId] = useState(null) // item waiting for "are you sure?"

  async function changeQty(productId, value) {
    if (value < 1 || value > 10) return
    try {
      await setQty(productId, value)
    } catch (err) {
      notify(errorMessage(err), 'danger')
    }
  }

  async function confirmRemove() {
    try {
      await removeItem(removeId)
      notify('Item removed from your cart.')
    } catch (err) {
      notify(errorMessage(err), 'danger')
    }
    setRemoveId(null)
  }

  async function handleCoupon(e) {
    e.preventDefault()
    try {
      const ok = await applyCoupon(couponInput)
      setCouponMsg(ok ? 'Coupon applied. 10% off!' : 'That code is not valid.')
    } catch (err) {
      setCouponMsg(errorMessage(err))
    }
  }

  return (
    <>
      <PageBanner title="Your cart" subtitle="Change quantities or remove items before you check out." />
      <Container className="py-4">
        {cart.items.length === 0 ? (
          <Alert variant="info">
            Your cart is empty. <Alert.Link as={Link} to="/shop">Continue shopping</Alert.Link>
          </Alert>
        ) : (
          <Row className="g-4">
            <Col lg={8}>
              <Alert variant="warning">Use code <b>NILA10</b> for 10% off your order.</Alert>
              {cart.items.map((item) => (
                <Card key={item.productId} className="mb-3">
                  <Card.Body className="d-flex flex-wrap align-items-center gap-3">
                    <div className="display-6">{item.emoji}</div>
                    <div className="flex-grow-1">
                      <Link to={`/products/${item.productId}`} className="fw-bold text-reset">{item.name}</Link><br />
                      <small className="text-muted">{item.category} | {money(item.price)} each</small>
                    </div>
                    <Form.Control
                      type="number" min="1" max="10" style={{ width: 80 }} value={item.quantity}
                      onChange={(e) => changeQty(item.productId, Number(e.target.value))}
                    />
                    <b>{money(item.lineTotal)}</b>
                    <Button variant="outline-danger" size="sm" onClick={() => setRemoveId(item.productId)}>🗑</Button>
                  </Card.Body>
                </Card>
              ))}
              <Button as={Link} to="/shop" variant="outline-primary">Continue shopping</Button>
            </Col>

            <Col lg={4}>
              <Card>
                <Card.Body>
                  <h5>Order summary</h5>
                  <div className="d-flex justify-content-between"><span>Subtotal</span><span>{money(cart.subtotal)}</span></div>
                  <div className="d-flex justify-content-between"><span>Discount</span><span>{money(cart.discount)}</span></div>
                  <div className="d-flex justify-content-between"><span>Delivery</span><span>{cart.delivery === 0 ? 'Free' : money(cart.delivery)}</span></div>
                  <hr />
                  <div className="d-flex justify-content-between fs-5 mb-3"><b>Total</b><b>{money(cart.total)}</b></div>
                  <Form onSubmit={handleCoupon}>
                    <InputGroup>
                      <Form.Control placeholder="Coupon code" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} />
                      <Button type="submit" variant="outline-primary">Apply</Button>
                    </InputGroup>
                  </Form>
                  {couponMsg && <small className={coupon ? 'text-success' : 'text-danger'}>{couponMsg}</small>}
                  <Button variant="primary" className="w-100 mt-3" onClick={() => navigate('/checkout')}>Go to checkout</Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
      </Container>

      <Modal show={removeId !== null} onHide={() => setRemoveId(null)} centered>
        <Modal.Header closeButton><Modal.Title>Remove item?</Modal.Title></Modal.Header>
        <Modal.Body>Do you want to remove this item from your cart?</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setRemoveId(null)}>Keep it</Button>
          <Button variant="danger" onClick={confirmRemove}>Yes, remove</Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default Cart
