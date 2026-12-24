import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Accordion, Alert, Badge } from 'react-bootstrap'
import PageBanner from '../components/PageBanner'
import Loading from '../components/Loading'
import { useAuth } from '../context/AuthContext'
import { ordersApi } from '../api'
import { errorMessage } from '../api/client'
import { formatDate, money, orderNumber } from '../utils/format'

// a customer sees their own orders, the admin sees all orders (the backend decides)
function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ordersApi
      .list()
      .then(setOrders)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <PageBanner
        title={user.role === 'admin' ? 'All orders' : 'My orders'}
        subtitle={user.role === 'admin' ? 'Every order placed in the shop.' : 'Everything you have ordered so far.'}
      />
      <Container className="py-4">
        <Loading loading={loading} error={error}>
          {orders.length === 0 ? (
            <Alert variant="info">No orders yet. <Alert.Link as={Link} to="/shop">Start shopping</Alert.Link></Alert>
          ) : (
            <Accordion>
              {orders.map((o) => (
                <Accordion.Item eventKey={String(o.id)} key={o.id}>
                  <Accordion.Header>
                    <span className="me-3"><b>#{orderNumber(o.id)}</b></span>
                    <span className="me-3 text-muted">{formatDate(o.createdAt)}</span>
                    <span className="me-3">{money(o.total)}</span>
                    <Badge bg="success">{o.status}</Badge>
                  </Accordion.Header>
                  <Accordion.Body>
                    {user.role === 'admin' && <p className="small text-muted">Customer: {o.name}, {o.phone}</p>}
                    <p className="small">Deliver to: {o.address}, {o.city} | Payment: {o.payment.toUpperCase()}</p>
                    {o.items.map((i) => (
                      <div key={i.id} className="d-flex justify-content-between small">
                        <span>{i.emoji} {i.name} × {i.quantity}</span>
                        <span>{money(i.price * i.quantity)}</span>
                      </div>
                    ))}
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          )}
        </Loading>
      </Container>
    </>
  )
}

export default Orders
