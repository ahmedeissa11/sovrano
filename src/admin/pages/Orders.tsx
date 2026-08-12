import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import type { AdminOrder } from '../types'
import { formatPrice } from '../../lib/format'

const date = (s: string) => new Date(s).toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function Orders() {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null)
  const [err, setErr] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    const q = status ? `?status=${status}` : ''
    adminApi.get<AdminOrder[]>(`/admin/orders${q}`).then(setOrders).catch((e) => setErr(e.message))
  }, [status])

  return (
    <div className="ad">
      <div className="ad-topbar">
        <h1 className="ad-page-title">Orders</h1>
        <select className="ad-select" style={{ maxWidth: 200 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option>pending</option>
          <option>confirmed</option>
          <option>processing</option>
          <option>shipped</option>
          <option>delivered</option>
          <option>cancelled</option>
        </select>
      </div>

      {err ? <p className="ad-err">{err}</p> : null}
      {!orders ? (
        <div className="ad-spinner" />
      ) : orders.length === 0 ? (
        <div className="ad-panel"><div className="ad-empty">No orders found.</div></div>
      ) : (
        <div className="ad-panel">
          <table className="ad-table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/admin/orders/${o.id}`}>{o.id.slice(0, 8)}</Link></td>
                  <td>{o.customer.fullName}<div className="ad-hint">{o.customer.email}</div></td>
                  <td>{date(o.createdAt)}</td>
                  <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td><span className="ad-badge">{o.paymentStatus ?? 'UNPAID'}</span></td>
                  <td><span className="ad-badge gold">{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
