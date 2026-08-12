import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import type { AdminCustomer, AdminOrder } from '../types'
import { formatPrice } from '../../lib/format'

const date = (s: string) => new Date(s).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>()
  const [data, setData] = useState<{ customer: AdminCustomer; orders: AdminOrder[] } | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!id) return
    adminApi
      .get<{ customer: AdminCustomer; orders: AdminOrder[] }>(`/admin/customers/${id}`)
      .then(setData)
      .catch((e) => setErr(e.message))
  }, [id])

  if (err) return <p className="ad-err">{err}</p>
  if (!data) return <div className="ad-spinner" />
  const { customer, orders } = data

  return (
    <div className="ad">
      <div className="ad-topbar">
        <h1 className="ad-page-title">{customer.fullName}</h1>
        <Link to="/admin/customers" className="ad-btn ghost">Back</Link>
      </div>

      <div className="ad-panel" style={{ padding: '1.2rem' }}>
        <div className="ad-grid-2">
          <div><span className="ad-hint">Email</span><div>{customer.email}</div></div>
          <div><span className="ad-hint">Phone</span><div>{customer.phone}</div></div>
          <div><span className="ad-hint">Address</span><div>{customer.address}</div></div>
          <div><span className="ad-hint">City</span><div>{customer.city}</div></div>
        </div>
      </div>

      <div className="ad-panel">
        <div className="ad-panel-head">Orders ({orders.length})</div>
        {orders.length === 0 ? (
          <div className="ad-empty">No orders.</div>
        ) : (
          <table className="ad-table">
            <thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/admin/orders/${o.id}`}>{o.id.slice(0, 8)}</Link></td>
                  <td>{date(o.createdAt)}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td><span className="ad-badge gold">{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
