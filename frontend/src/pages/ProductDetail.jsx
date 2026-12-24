import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Container, Row, Col, Badge, Button, Card, Alert } from 'react-bootstrap'
import Stars from '../components/Stars'
import Loading from '../components/Loading'
import { useAddToCart } from '../components/ProductCard'
import { productsApi, reviewsApi } from '../api'
import { errorMessage } from '../api/client'
import { formatDate, money } from '../utils/format'

function ProductDetail() {
  const { id } = useParams() // from the address /products/:id
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const addToCart = useAddToCart()

  useEffect(() => {
    setLoading(true)
    Promise.all([productsApi.get(id), reviewsApi.list(id)])
      .then(([p, r]) => {
        setProduct(p)
        setReviews(r)
        setError('')
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <Container className="py-5">
      <Button as={Link} to="/shop" variant="link" className="px-0 mb-3">← Back to shop</Button>
      <Loading loading={loading} error={error}>
        {product && (
          <>
            <Row className="g-4">
              <Col md={5}>
                <div className="product-emoji rounded" style={{ fontSize: '9rem' }}>{product.emoji}</div>
              </Col>
              <Col md={7}>
                <Badge bg="secondary" className="mb-2">{product.category}</Badge>
                <h1 className="h2">{product.name}</h1>
                <p className="text-muted">Made in {product.city}</p>
                {product.rating > 0 && <p><Stars rating={product.rating} /> {product.rating}</p>}
                <p>{product.description}</p>
                <h3>{money(product.price)}</h3>
                <p className={product.stock > 0 ? 'text-success' : 'text-danger'}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </p>
                <Button variant="primary" size="lg" disabled={product.stock === 0} onClick={() => addToCart(product)}>
                  Add to cart
                </Button>
              </Col>
            </Row>

            <h4 className="mt-5">Reviews for this product</h4>
            {reviews.length === 0 ? (
              <Alert variant="light">No reviews yet. <Link to="/reviews">Be the first to write one.</Link></Alert>
            ) : (
              reviews.map((r) => (
                <Card key={r.id} className="mb-2">
                  <Card.Body>
                    <b>{r.userName}</b> <small className="text-muted">{formatDate(r.date)}</small>{' '}
                    <Stars rating={r.rating} />
                    <p className="mb-0">{r.comment}</p>
                  </Card.Body>
                </Card>
              ))
            )}
          </>
        )}
      </Loading>
    </Container>
  )
}

export default ProductDetail
