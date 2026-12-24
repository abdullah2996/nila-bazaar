import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Button, Card, Carousel, Accordion } from 'react-bootstrap'
import ProductCard from '../components/ProductCard'
import Stars from '../components/Stars'
import Loading from '../components/Loading'
import { productsApi, reviewsApi } from '../api'
import { errorMessage } from '../api/client'
import { formatDate } from '../utils/format'

const categories = [
  { name: 'Pottery', emoji: '🏺' },
  { name: 'Home Decor', emoji: '🛋️' },
  { name: 'Clothing', emoji: '🧣' },
  { name: 'Footwear', emoji: '👞' },
]

function Home() {
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  // load the data from the backend when the page opens
  useEffect(() => {
    Promise.all([productsApi.list(), reviewsApi.list()])
      .then(([p, r]) => {
        setProducts(p)
        setReviews(r)
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  const topRated = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4)

  return (
    <>
      <header className="hero py-5">
        <Container className="py-4">
          <Row className="align-items-center g-4">
            <Col lg={7}>
              <h1 className="display-5 fw-bold">Blue pottery, ralli quilts and other things made by hand.</h1>
              <p className="lead mt-3">
                Nila Bazaar brings work from artisans in Multan, Peshawar, Sindh and Kashmir into one small online
                shop. Every piece is made in Pakistan.
              </p>
              <Button as={Link} to="/shop" size="lg" className="btn-gold me-2">Shop the collection</Button>
              <Button as={Link} to="/signup" size="lg" variant="outline-light">Create account</Button>
            </Col>
            <Col lg={5} className="text-center display-1">🏺</Col>
          </Row>
        </Container>
      </header>

      <Container className="py-5">
        <h2>Browse by craft</h2>
        <p className="text-muted">Pick a category to jump straight to it.</p>
        <Row className="g-3">
          {categories.map((c) => (
            <Col xs={6} md={3} key={c.name}>
              <Card className="text-center cat-tile cursor-pointer" onClick={() => navigate(`/shop?category=${encodeURIComponent(c.name)}`)}>
                <Card.Body>
                  <div className="display-5">{c.emoji}</div>
                  <b>{c.name}</b>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      <div className="band py-5">
        <Container>
          <div className="d-flex justify-content-between align-items-end mb-3">
            <div>
              <h2 className="mb-0">Top rated this month</h2>
              <p className="text-muted mb-0">What customers keep coming back for.</p>
            </div>
            <Button as={Link} to="/shop" variant="outline-primary">See all products</Button>
          </div>
          <Loading loading={loading} error={error}>
            <Row xs={1} sm={2} lg={4} className="g-4">
              {topRated.map((p) => (
                <Col key={p.id}><ProductCard product={p} /></Col>
              ))}
            </Row>
          </Loading>
        </Container>
      </div>

      <Container className="py-5">
        <Row className="g-4 text-center">
          <Col md={4}><div className="display-6">🧑‍🎨</div><h5>Made by real artisans</h5><p className="text-muted">Every product comes from a named craft region.</p></Col>
          <Col md={4}><div className="display-6">🚚</div><h5>Delivery across Pakistan</h5><p className="text-muted">Rs. 250 flat rate, free above Rs. 5,000.</p></Col>
          <Col md={4}><div className="display-6">↩️</div><h5>7-day returns</h5><p className="text-muted">Not what you expected? Send it back within a week.</p></Col>
        </Row>
      </Container>

      {reviews.length > 0 && (
        <div className="band py-5">
          <Container>
            <div className="d-flex justify-content-between align-items-end mb-3">
              <h2 className="mb-0">What buyers are saying</h2>
              <Button as={Link} to="/reviews" variant="outline-primary">Read all reviews</Button>
            </div>
            <Carousel variant="dark" indicators={false} interval={null}>
              {reviews.slice(0, 3).map((r) => (
                <Carousel.Item key={r.id}>
                  <Card className="mx-auto" style={{ maxWidth: 640 }}>
                    <Card.Body className="px-5 pb-5">
                      <b>{r.userName}</b> <small className="text-muted">{formatDate(r.date)}</small>
                      <div><Stars rating={r.rating} /></div>
                      <p className="mt-2 mb-1">{r.comment}</p>
                      <small className="text-muted">On: {r.productName}</small>
                    </Card.Body>
                  </Card>
                </Carousel.Item>
              ))}
            </Carousel>
          </Container>
        </div>
      )}

      <Container className="py-5" style={{ maxWidth: 800 }}>
        <h2 className="mb-3">Quick answers</h2>
        <Accordion defaultActiveKey="0">
          <Accordion.Item eventKey="0">
            <Accordion.Header>How long does delivery take?</Accordion.Header>
            <Accordion.Body>3 to 5 working days in big cities and up to 7 days elsewhere in Pakistan.</Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="1">
            <Accordion.Header>Can I return a product?</Accordion.Header>
            <Accordion.Body>Yes. Send it back within 7 days if it is unused and in the original packing.</Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="2">
            <Accordion.Header>Is cash on delivery available?</Accordion.Header>
            <Accordion.Body>Yes, along with JazzCash, EasyPaisa and card payments.</Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </Container>

      <div className="hero py-5 text-center">
        <Container>
          <h3>Do you make something worth selling?</h3>
          <p>List it on Nila Bazaar in about two minutes.</p>
          <Button as={Link} to="/sell" className="btn-gold">Add your product</Button>
        </Container>
      </div>
    </>
  )
}

export default Home
