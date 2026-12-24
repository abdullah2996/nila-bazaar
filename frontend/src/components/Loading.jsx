import { Alert, Spinner } from 'react-bootstrap'

// <Loading loading={loading} error={error}> ...content... </Loading>
// shows a spinner while loading, an error box if the request failed, otherwise the content
function Loading({ loading, error, children }) {
  if (loading) {
    return <div className="text-center py-5"><Spinner animation="border" /></div>
  }
  if (error) {
    return <Alert variant="danger">{error}</Alert>
  }
  return children
}

export default Loading
