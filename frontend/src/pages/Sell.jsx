import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup, Table, Modal } from 'react-bootstrap'
import PageBanner from '../components/PageBanner'
import Loading from '../components/Loading'
import { useNotice } from '../context/NoticeContext'
import { productsApi } from '../api'
import { errorMessage } from '../api/client'
import { money } from '../utils/format'

const categoryOptions = ['Pottery', 'Home Decor', 'Clothing', 'Footwear', 'Lighting', 'Jewellery']
const cityOptions = ['Multan', 'Peshawar', 'Hala (Sindh)', 'Srinagar / Kashmir', 'Gujrat', 'Other']
const emptyForm = { name: '', category: '', city: '', price: '', stock: 1, description: '' }

// only sellers and the admin can open this page (see ProtectedRoute in App.jsx)
function Sell() {
  const { notify } = useNotice()
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [mine, setMine] = useState([])        // products of this seller
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [editing, setEditing] = useState(null) // product being edited { id, name, price, stock }

  const loadMine = useCallback(async () => {
    try {
      setMine(await productsApi.mine())
    } catch (err) {
      setLoadError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMine()
  }, [loadMine])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.name.trim().length < 3) return setError('Name must be at least 3 characters')
    if (!form.category) return setError('Select a category')
    if (!form.city) return setError('Select where it is made')
    if (Number(form.price) < 100) return setError('Price must be at least Rs. 100')
    if (Number(form.stock) < 1) return setError('Stock must be at least 1')
    if (form.description.trim().length < 20) return setError('Description must be at least 20 characters')
    setError('')
    try {
      const created = await productsApi.create({
        name: form.name.trim(),
        category: form.category,
        city: form.city,
        price: Number(form.price),
        stock: Number(form.stock),
        description: form.description.trim(),
      })
      notify(`"${created.name}" is now listed in the shop.`)
      setForm(emptyForm)
      loadMine()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function saveEdit() {
    try {
      await productsApi.update(editing.id, { price: Number(editing.price), stock: Number(editing.stock) })
      notify('Product updated.')
      setEditing(null)
      loadMine()
    } catch (err) {
      notify(errorMessage(err), 'danger')
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    try {
      await productsApi.remove(product.id)
      notify('Product deleted.')
      loadMine()
    } catch (err) {
      notify(errorMessage(err), 'danger')
    }
  }

  return (
    <>
      <PageBanner title="Add your product" subtitle="Fill in the details and your craft is ready to list." />
      <Container className="py-4">
        <Row className="g-4">
          <Col lg={8}>
            <Card>
              <Card.Body>
                <Form onSubmit={handleSubmit}>
                  <h4>Product details</h4>
                  {error && <Alert variant="danger">{error}</Alert>}
                  <Form.Label>Product name</Form.Label>
                  <Form.Control name="name" value={form.name} onChange={handleChange} placeholder="e.g. Hand painted diya set" className="mb-3" />
                  <Row className="g-3 mb-3">
                    <Col md={6}>
                      <Form.Label>Category</Form.Label>
                      <Form.Select name="category" value={form.category} onChange={handleChange}>
                        <option value="">Select category</option>
                        {categoryOptions.map((c) => <option key={c}>{c}</option>)}
                      </Form.Select>
                    </Col>
                    <Col md={6}>
                      <Form.Label>Made in</Form.Label>
                      <Form.Select name="city" value={form.city} onChange={handleChange}>
                        <option value="">Select city</option>
                        {cityOptions.map((c) => <option key={c}>{c}</option>)}
                      </Form.Select>
                    </Col>
                  </Row>
                  <Row className="g-3 mb-3">
                    <Col md={6}>
                      <Form.Label>Price</Form.Label>
                      <InputGroup><InputGroup.Text>Rs.</InputGroup.Text><Form.Control type="number" name="price" value={form.price} onChange={handleChange} /></InputGroup>
                    </Col>
                    <Col md={6}>
                      <Form.Label>Stock available</Form.Label>
                      <Form.Control type="number" name="stock" value={form.stock} onChange={handleChange} />
                    </Col>
                  </Row>
                  <Form.Label>Description</Form.Label>
                  <Form.Control as="textarea" rows={4} name="description" value={form.description} onChange={handleChange} placeholder="Tell buyers about the material, size and how it is made." className="mb-3" />
                  <Button type="submit" variant="primary">List my product</Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4}>
            <Card>
              <Card.Body>
                <h5>Tips for a good listing</h5>
                <ul className="mb-0">
                  <li>Write the size in inches or cm.</li>
                  <li>Mention the material honestly.</li>
                  <li>Price should include your effort.</li>
                  <li>Keep your stock number up to date.</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <h4 className="mt-5">Your products</h4>
        <Loading loading={loading} error={loadError}>
          {mine.length === 0 ? (
            <Alert variant="info">You have not listed anything yet.</Alert>
          ) : (
            <Table responsive hover className="align-middle">
              <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
              <tbody>
                {mine.map((p) => (
                  <tr key={p.id}>
                    <td className="fs-4">{p.emoji}</td>
                    <td><Link to={`/products/${p.id}`}>{p.name}</Link></td>
                    <td>{p.category}</td>
                    <td>{money(p.price)}</td>
                    <td>{p.stock}</td>
                    <td className="text-end">
                      <Button size="sm" variant="outline-primary" className="me-1" onClick={() => setEditing({ id: p.id, name: p.name, price: p.price, stock: p.stock })}>Edit</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => handleDelete(p)}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Loading>
      </Container>

      <Modal show={editing !== null} onHide={() => setEditing(null)} centered>
        <Modal.Header closeButton><Modal.Title>Edit {editing?.name}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Label>Price (Rs.)</Form.Label>
          <Form.Control type="number" value={editing?.price ?? ''} onChange={(e) => setEditing({ ...editing, price: e.target.value })} className="mb-3" />
          <Form.Label>Stock</Form.Label>
          <Form.Control type="number" value={editing?.stock ?? ''} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          <Button variant="primary" onClick={saveEdit}>Save</Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default Sell
