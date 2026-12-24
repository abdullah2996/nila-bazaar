import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Navbar, Nav, Container, Button, Badge } from 'react-bootstrap'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useNotice } from '../context/NoticeContext'

// props: onCartClick (opens the side cart)
function NavBar({ onCartClick }) {
  const { user, logout } = useAuth()
  const { cart } = useCart()
  const { notify } = useNotice()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    notify('You have been logged out.')
    navigate('/')
  }

  return (
    <Navbar expand="lg" variant="dark" className="nb-nav" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/">
          <span className="brand-dot"></span>Nila Bazaar
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
            <Nav.Link as={NavLink} to="/shop">Shop</Nav.Link>
            <Nav.Link as={NavLink} to="/reviews">Reviews</Nav.Link>
            <Nav.Link as={NavLink} to="/sell">Sell with us</Nav.Link>
            {(user?.role === 'customer' || user?.role === 'admin') && (
              <Nav.Link as={NavLink} to="/orders">{user.role === 'admin' ? 'All orders' : 'My orders'}</Nav.Link>
            )}
          </Nav>
          <div className="d-flex align-items-center gap-2">
            {user ? (
              <>
                <span className="text-white small">Hi, {user.name} <Badge bg="secondary">{user.role}</Badge></span>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>Logout</Button>
              </>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline-light" size="sm">Login</Button>
                <Button as={Link} to="/signup" size="sm" className="btn-gold">Sign up</Button>
              </>
            )}
            <Button variant="outline-light" size="sm" onClick={onCartClick}>
              🛒 <Badge bg="warning" text="dark">{cart.count}</Badge>
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default NavBar
