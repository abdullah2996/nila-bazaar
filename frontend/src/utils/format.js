export const money = (n) => `Rs. ${Number(n).toLocaleString()}`

// the database id 1 is shown as NB-1001
export const orderNumber = (id) => `NB-${1000 + id}`

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
