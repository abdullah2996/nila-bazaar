import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Container, Row, Col, Button, Form, Alert } from 'react-bootstrap'
import PageBanner from '../components/PageBanner'
import ProductCard from '../components/ProductCard'
import Loading from '../components/Loading'
import { productsApi } from '../api'
import { errorMessage } from '../api/client'

function Shop() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  // the selected category lives in the address bar: /shop?category=Pottery
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || 'All'

  useEffect(() => {
    productsApi
      .list()
      .then(setProducts)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  function selectCategory(name) {
    if (name === 'All') setSearchParams({})
    else setSearchParams({ category: name })
  }

  const categories = ['All', ...new Set(products.map((p) => p.category))]
  const visible = products.filter(
    (p) =>
      (category === 'All' || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <>
      <PageBanner title="Shop all crafts" subtitle="Filter by craft or search by name." />
      <Container className="py-4">
        <Row className="g-3 align-items-center mb-4">
          <Col md={8} className="d-flex flex-wrap gap-2">
            {categories.map((c) => (
              <Button key={c} size="sm" variant={category === c ? 'primary' : 'outline-primary'} onClick={() => selectCategory(c)}>
                {c}
              </Button>
            ))}
          </Col>
          <Col md={4}>
            <Form.Control type="search" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </Col>
        </Row>

        <Loading loading={loading} error={error}>
          {visible.length === 0 ? (
            <Alert variant="info">No products match your search.</Alert>
          ) : (
            <Row xs={1} sm={2} lg={3} xl={4} className="g-4">
              {visible.map((p) => (
                <Col key={p.id}><ProductCard product={p} /></Col>
              ))}
            </Row>
          )}
        </Loading>
      </Container>
    </>
  )
}

export default Shop
