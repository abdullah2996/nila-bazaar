import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar'
import MiniCart from './components/MiniCart'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import Orders from './pages/Orders'
import Reviews from './pages/Reviews'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Sell from './pages/Sell'
import NotFound from './pages/NotFound'

function App() {
  const [showMiniCart, setShowMiniCart] = useState(false)
  const { pathname } = useLocation()

  // start at the top of the page whenever the route changes
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <NavBar onCartClick={() => setShowMiniCart(true)} />

      <Routes>
        {/* open to everyone */}
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* customers only */}
        <Route path="/cart" element={<ProtectedRoute roles={['customer']}><Cart /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute roles={['customer']}><Checkout /></ProtectedRoute>} />
        <Route path="/order-success/:id" element={<ProtectedRoute roles={['customer', 'admin']}><OrderSuccess /></ProtectedRoute>} />

        {/* customer (own orders) and admin (all orders) */}
        <Route path="/orders" element={<ProtectedRoute roles={['customer', 'admin']}><Orders /></ProtectedRoute>} />

        {/* sellers and admin */}
        <Route path="/sell" element={<ProtectedRoute roles={['seller', 'admin']}><Sell /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />
      <MiniCart show={showMiniCart} onClose={() => setShowMiniCart(false)} />
    </>
  )
}

export default App
