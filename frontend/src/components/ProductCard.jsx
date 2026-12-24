import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Card, Badge, Button } from 'react-bootstrap'
import Stars from './Stars'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useNotice } from '../context/NoticeContext'
import { errorMessage } from '../api/client'
import { money } from '../utils/format'

// one function used by every page that has an "Add to cart" button
export function useAddToCart() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const { notify } = useNotice()
  const navigate = useNavigate()
  const location = useLocation()

  return async function addToCart(product, quantity = 1) {
    if (!user) {
      notify('Please log in to add items to your cart.', 'danger')
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }
    if (user.role !== 'customer') {
      notify('Only customer accounts can shop. Log in as a customer.', 'danger')
      return
    }
    try {
      await addItem(product.id, quantity)
      notify(`${product.name} added to your cart.`)
    } catch (err) {
      notify(errorMessage(err), 'danger')
    }
  }
}

// props: product
function ProductCard({ product }) {
  const addToCart = useAddToCart()

  return (
    <Card className="h-100 shadow-sm">
      <Link to={`/products/${product.id}`} className="text-decoration-none">
        <div className="product-emoji">{product.emoji}</div>
      </Link>
      <Card.Body className="d-flex flex-column">
        <Badge bg="secondary" className="align-self-start mb-2">{product.category}</Badge>
        <Card.Title className="fs-6">
          <Link to={`/products/${product.id}`} className="text-reset text-decoration-none">{product.name}</Link>
        </Card.Title>
        <Card.Text className="text-muted small mb-1">{product.city}</Card.Text>
        {product.rating > 0 && <div className="small mb-2"><Stars rating={product.rating} /> {product.rating}</div>}
        {product.stock === 0 && <Badge bg="danger" className="align-self-start mb-2">Out of stock</Badge>}
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <strong>{money(product.price)}</strong>
          <Button variant="primary" size="sm" disabled={product.stock === 0} onClick={() => addToCart(product)}>Add</Button>
        </div>
      </Card.Body>
    </Card>
  )
}

export default ProductCard
