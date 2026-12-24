import { useNavigate } from 'react-router-dom'
import { Offcanvas, ListGroup, Button } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { money } from '../utils/format'

// the cart that slides in from the right. props: show, onClose
function MiniCart({ show, onClose }) {
  const { user } = useAuth()
  const { cart } = useCart()
  const navigate = useNavigate()

  function open(path) {
    onClose()
    navigate(path)
  }

  return (
    <Offcanvas show={show} onHide={onClose} placement="end">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>Your cart ({cart.count} items)</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column">
        {!user ? (
          <>
            <p className="text-muted">Log in as a customer to use the cart.</p>
            <Button variant="primary" onClick={() => open('/login')}>Log in</Button>
          </>
        ) : user.role !== 'customer' ? (
          <p className="text-muted">Only customer accounts have a cart.</p>
        ) : (
          <>
            {cart.items.length === 0 ? (
              <p className="text-muted">Your cart is empty.</p>
            ) : (
              <ListGroup variant="flush">
                {cart.items.map((item) => (
                  <ListGroup.Item key={item.productId} className="d-flex justify-content-between">
                    <span>{item.emoji} {item.name} <small className="text-muted">Qty {item.quantity}</small></span>
                    <strong>{money(item.lineTotal)}</strong>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
            <div className="mt-auto">
              <div className="d-flex justify-content-between mb-3">
                <span>Subtotal</span>
                <strong>{money(cart.subtotal)}</strong>
              </div>
              <Button variant="outline-primary" className="w-100 mb-2" onClick={() => open('/cart')}>View cart</Button>
              <Button variant="primary" className="w-100" disabled={cart.items.length === 0} onClick={() => open('/checkout')}>
                Checkout
              </Button>
            </div>
          </>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  )
}

export default MiniCart
