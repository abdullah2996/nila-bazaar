import { Link } from 'react-router-dom'
import { Container, Row, Col } from 'react-bootstrap'

function Footer() {
  return (
    <footer className="nb-nav text-white py-4 mt-5">
      <Container>
        <Row className="g-4">
          <Col md={6}>
            <h5>Nila Bazaar</h5>
            <p className="small text-white-50">Handmade crafts from Pakistani artisans.</p>
          </Col>
          <Col xs={6} md={3}>
            <h6>Shop</h6>
            <ul className="list-unstyled small">
              <li><Link to="/shop" className="text-white-50">All products</Link></li>
              <li><Link to="/cart" className="text-white-50">Your cart</Link></li>
              <li><Link to="/reviews" className="text-white-50">Reviews</Link></li>
            </ul>
          </Col>
          <Col xs={6} md={3}>
            <h6>Account</h6>
            <ul className="list-unstyled small">
              <li><Link to="/login" className="text-white-50">Login</Link></li>
              <li><Link to="/signup" className="text-white-50">Create account</Link></li>
              <li><Link to="/sell" className="text-white-50">Add a product</Link></li>
            </ul>
          </Col>
        </Row>
        <hr />
        <small>© 2026 Nila Bazaar. React + NestJS + PostgreSQL.</small>
      </Container>
    </footer>
  )
}

export default Footer
