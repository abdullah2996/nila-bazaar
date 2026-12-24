import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { cartApi } from '../api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const emptyCart = { items: [], count: 0, subtotal: 0, couponApplied: false, discount: 0, delivery: 0, total: 0 }

// The cart lives in the database (one cart per customer). This context keeps a copy of it
// so the navbar badge, cart page and checkout all show the same numbers.
export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(emptyCart)
  const [coupon, setCoupon] = useState('') // coupon code the customer applied
  const isCustomer = user?.role === 'customer'

  const reload = useCallback(
    async (code = coupon) => {
      if (!isCustomer) {
        setCart(emptyCart)
        return emptyCart
      }
      const fresh = await cartApi.get(code)
      setCart(fresh)
      return fresh
    },
    [isCustomer, coupon],
  )

  // load the cart when a customer logs in, empty it when they log out
  useEffect(() => {
    if (isCustomer) {
      cartApi.get('').then(setCart).catch(() => setCart(emptyCart))
    } else {
      setCart(emptyCart)
      setCoupon('')
    }
  }, [isCustomer, user?.id])

  const addItem = async (productId, quantity = 1) => setCart(await cartApi.add(productId, quantity))

  const setQty = async (productId, quantity) => {
    const updated = await cartApi.setQty(productId, quantity)
    setCart(coupon ? await cartApi.get(coupon) : updated)
  }

  const removeItem = async (productId) => {
    await cartApi.remove(productId)
    await reload()
  }

  // returns true if the code was accepted
  const applyCoupon = async (code) => {
    const result = await cartApi.get(code)
    if (result.couponApplied) {
      setCoupon(code.trim().toUpperCase())
      setCart(result)
      return true
    }
    setCoupon('')
    await reload('')
    return false
  }

  // called after an order was placed (the backend has already emptied the cart)
  const afterOrder = () => {
    setCoupon('')
    setCart(emptyCart)
  }

  return (
    <CartContext.Provider value={{ cart, coupon, addItem, setQty, removeItem, applyCoupon, afterOrder, reload }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
