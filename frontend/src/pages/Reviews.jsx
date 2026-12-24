import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar } from 'react-bootstrap'
import PageBanner from '../components/PageBanner'
import Stars from '../components/Stars'
import Loading from '../components/Loading'
import { useAuth } from '../context/AuthContext'
import { useNotice } from '../context/NoticeContext'
import { productsApi, reviewsApi } from '../api'
import { errorMessage } from '../api/client'
import { formatDate } from '../utils/format'

function Reviews() {
  const { user } = useAuth()
  const { notify } = useNotice()
  const [reviews, setReviews] = useState([])
  const [summary, setSummary] = useState({ count: 0, average: 0, breakdown: {} })
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // review form
  const [productId, setProductId] = useState('')
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [formError, setFormError] = useState('')

  const load = useCallback(async () => {
    try {
      const [r, s, p] = await Promise.all([reviewsApi.list(), reviewsApi.summary(), productsApi.list()])
      setReviews(r)
      setSummary(s)
      setProducts(p)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!productId) return setFormError('Choose a product')
    if (rating === 0) return setFormError('Choose a star rating')
    if (comment.trim().length < 10) return setFormError('Review must be at least 10 characters')
    setFormError('')
    try {
      await reviewsApi.create({ productId: Number(productId), rating, comment: comment.trim() })
      notify('Thanks! Your review has been added.')
      setProductId('')
      setRating(0)
      setComment('')
      load() // reload the list, the average and the star bars
    } catch (err) {
      setFormError(errorMessage(err))
    }
  }

  return (
    <>
      <PageBanner title="Customer reviews" subtitle="Honest words from people who bought from us." />
      <Container className="py-4">
        <Loading loading={loading} error={error}>
          <Row className="g-4">
            <Col lg={4}>
              <Card className="mb-4 text-center">
                <Card.Body>
                  <div className="display-4 fw-bold">{summary.average}</div>
                  <Stars rating={summary.average} />
                  <p className="text-muted">Based on {summary.count} reviews</p>
                  {[5, 4, 3, 2, 1].map((star) => {
                    const n = summary.breakdown[star] ?? 0
                    const percent = summary.count ? Math.round((n / summary.count) * 100) : 0
                    return (
                      <div key={star} className="d-flex align-items-center gap-2 small">
                        <span style={{ width: 24 }}>{star}★</span>
                        <ProgressBar now={percent} className="flex-grow-1" style={{ height: 10 }} />
                        <span style={{ width: 34 }}>{percent}%</span>
                      </div>
                    )
                  })}
                </Card.Body>
              </Card>

              <Card>
                <Card.Body>
                  <h4>Write a review</h4>
                  {!user ? (
                    <Alert variant="info" className="mb-0">
                      <Link to="/login" state={{ from: '/reviews' }}>Log in</Link> as a customer to write a review.
                    </Alert>
                  ) : user.role !== 'customer' ? (
                    <Alert variant="info" className="mb-0">Only customer accounts can write reviews.</Alert>
                  ) : (
                    <Form onSubmit={handleSubmit}>
                      {formError && <Alert variant="danger">{formError}</Alert>}
                      <Form.Label>Product</Form.Label>
                      <Form.Select value={productId} onChange={(e) => setProductId(e.target.value)} className="mb-3">
                        <option value="">Choose a product</option>
                        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </Form.Select>
                      <Form.Label>Your rating</Form.Label>
                      <div className="mb-3 fs-3">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span key={n} className={`star-pick ${n <= rating ? 'on' : ''}`} onClick={() => setRating(n)}>★</span>
                        ))}
                      </div>
                      <Form.Label>Your review</Form.Label>
                      <Form.Control as="textarea" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the quality, packing and delivery?" className="mb-3" />
                      <Button type="submit" variant="primary">Submit review</Button>
                    </Form>
                  )}
                </Card.Body>
              </Card>
            </Col>

            <Col lg={8}>
              {reviews.map((r) => (
                <Card key={r.id} className="mb-3">
                  <Card.Body>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="avatar">{r.userName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}</span>
                      <div><b>{r.userName}</b><br /><small className="text-muted">{formatDate(r.date)}</small></div>
                      <span className="ms-auto"><Stars rating={r.rating} /></span>
                    </div>
                    <p className="mb-1">{r.comment}</p>
                    <small className="text-muted">On: <Link to={`/products/${r.productId}`}>{r.productName}</Link></small>
                  </Card.Body>
                </Card>
              ))}
            </Col>
          </Row>
        </Loading>
      </Container>
    </>
  )
}

export default Reviews
