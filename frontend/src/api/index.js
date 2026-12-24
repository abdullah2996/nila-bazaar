import { api } from './client'

const data = (promise) => promise.then((res) => res.data.data)

export const authApi = {
  signup: (body) => data(api.post('/auth/signup', body)),
  login: (body) => data(api.post('/auth/login', body)),
  me: () => data(api.get('/auth/me')),
  logout: () => data(api.post('/auth/logout')),
}

export const productsApi = {
  list: () => data(api.get('/products')),
  mine: () => data(api.get('/products/mine')),
  get: (id) => data(api.get(`/products/${id}`)),
  create: (body) => data(api.post('/products', body)),
  update: (id, body) => data(api.put(`/products/${id}`, body)),
  remove: (id) => data(api.delete(`/products/${id}`)),
}

export const cartApi = {
  get: (coupon) => data(api.get('/cart', { params: coupon ? { coupon } : {} })),
  add: (productId, quantity = 1) => data(api.post('/cart/items', { productId, quantity })),
  setQty: (productId, quantity) => data(api.patch(`/cart/items/${productId}`, { quantity })),
  remove: (productId) => data(api.delete(`/cart/items/${productId}`)),
}

export const ordersApi = {
  create: (body) => data(api.post('/orders', body)),
  list: () => data(api.get('/orders')),
  get: (id) => data(api.get(`/orders/${id}`)),
}

export const reviewsApi = {
  list: (productId) => data(api.get('/reviews', { params: productId ? { productId } : {} })),
  summary: () => data(api.get('/reviews/summary')),
  create: (body) => data(api.post('/reviews', body)),
}
