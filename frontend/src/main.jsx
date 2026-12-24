import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.jsx'
import { NoticeProvider } from './context/NoticeContext'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// the providers share data (notices, logged-in user, cart) with every component below them
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <NoticeProvider>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </NoticeProvider>
    </BrowserRouter>
  </StrictMode>,
)
