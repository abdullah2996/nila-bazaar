import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Container, Button, Card } from 'react-bootstrap'
import Loading from '../components/Loading'
import { ordersApi } from '../api'
import { errorMessage } from '../api/client'
import { money, orderNumber } from '../utils/format'

function OrderSuccess() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ordersApi
      .get(id)
      .then(setOrder)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <Container className="py-5 text-center" style={{ maxWidth: 600 }}>
      <Loading loading={loading} error={error}>
        {order && (
          <>
            <div className="display-1">🎉</div>
            <h2>Thank you, {order.name}, your order is placed!</h2>
            <p>
              Order number <b>#{orderNumber(order.id)}</b>. Your handmade items will reach {order.city} in 3 to 5 working days.
            </p>
            <Card className="text-start my-4">
              <Card.Body>
                {order.items.map((i) => (
                  <div key={i.id} className="d-flex justify-content-between small mb-1">
                    <span>{i.emoji} {i.name} × {i.quantity}</span>
                    <span>{money(i.price * i.quantity)}</span>
                  </div>
                ))}
                <hr />
                <div className="d-flex justify-content-between"><span>Delivery</span><span>{order.delivery === 0 ? 'Free' : money(order.delivery)}</span></div>
                <div className="d-flex justify-content-between"><b>Total ({order.payment.toUpperCase()})</b><b>{money(order.total)}</b></div>
              </Card.Body>
            </Card>
            <div className="d-flex justify-content-center gap-2">
              <Button as={Link} to="/shop" variant="primary">Keep shopping</Button>
              <Button as={Link} to="/orders" variant="outline-primary">My orders</Button>
              <Button as={Link} to="/reviews" variant="outline-primary">Write a review</Button>
            </div>
          </>
        )}
      </Loading>
    </Container>
  )
}

export default OrderSuccess
