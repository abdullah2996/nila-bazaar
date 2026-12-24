import { createContext, useCallback, useContext, useState } from 'react'
import { Toast, ToastContainer } from 'react-bootstrap'

const NoticeContext = createContext(null)

// notify('Saved') shows a small message in the corner for 3 seconds
export function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null) // { message, variant }

  const notify = useCallback((message, variant = 'success') => {
    setNotice({ message, variant })
  }, [])

  return (
    <NoticeContext.Provider value={{ notify }}>
      {children}
      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 2000 }}>
        <Toast
          show={notice !== null}
          onClose={() => setNotice(null)}
          delay={3500}
          autohide
          bg={notice?.variant === 'danger' ? 'danger' : 'success'}
        >
          <Toast.Body className="text-white">{notice?.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </NoticeContext.Provider>
  )
}

export const useNotice = () => useContext(NoticeContext)
