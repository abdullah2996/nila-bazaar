import { Container } from 'react-bootstrap'

function PageBanner({ title, subtitle }) {
  return (
    <div className="hero py-4">
      <Container>
        <h1 className="h2 fw-bold mb-1">{title}</h1>
        {subtitle && <p className="mb-0">{subtitle}</p>}
      </Container>
    </div>
  )
}

export default PageBanner
