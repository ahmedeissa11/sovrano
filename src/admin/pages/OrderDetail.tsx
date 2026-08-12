import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import type { AdminOrder } from '../types'
import { formatPrice } from '../../lib/format'
import { ORDER_STATUSES } from './statuses'

const date = (s: string) => new Date(s).toLocaleString()

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<AdminOrder | null>(null)
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    if (!id) return
    adminApi.get<AdminOrder>(`/admin/orders/${id}`).then(setOrder).catch((e) => setErr(e.message))
  }
  useEffect(load, [id])

  const setStatus = async (status: string) => {
    setSaving(true)
    try {
      await adminApi.patch(`/admin/orders/${id}/status`, { status })
      load()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (err) return <p className="ad-err">{err}</p>
  if (!order) return <div className="ad-spinner" />

  return (
    <div className="ad">
      <div className="ad-topbar">
        <h1 className="ad-page-title">Order {order.id.slice(0, 8)}</h1>
        <Link to="/admin/orders" className="ad-btn ghost">Back</Link>
      </div>

      <div className="ad-cards">
        <div className="ad-card"><div className="label">Date</div><div className="value" style={{ fontSize: '1rem' }}>{date(order.createdAt)}</div></div>
        <div className="ad-card"><div className="label">Total</div><div className="value">{formatPrice(order.total)}</div></div>
        <div className="ad-card"><div className="label">Payment</div><div className="value" style={{ fontSize: '1rem' }}>{order.paymentStatus ?? 'UNPAID'}</div></div>
      </div>

      <div className="ad-panel">
        <div className="ad-panel-head">Items (snapshot prices)</div>
        <table className="ad-table">
          <thead><tr><th>Product</th><th>Unit Price</th><th>Qty</th><th>Line Total</th></tr></thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.productId + i.quantity}>
                <td>{i.name}</td>
                <td>{formatPrice(i.unitPrice)}</td>
                <td>{i.quantity}</td>
                <td>{formatPrice(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ad-panel" style={{ padding: '1.2rem' }}>
        <div className="ad-panel-head" style={{ padding: 0, marginBottom: '0.8rem' }}>Customer</div>
        <div className="ad-grid-2">
          <div><strong>{order.customer.fullName}</strong></div>
          <div className="ad-hint">{order.customer.email}</div>
          <div className="ad-hint">{order.customer.phone}</div>
          <div className="ad-hint">{order.customer.address}, {order.customer.city}</div>
        </div>
      </div>

      <div className="ad-panel" style={{ padding: '1.2rem' }}>
        <div className="ad-panel-head" style={{ padding: 0, marginBottom: '0.8rem' }}>Order Status</div>
        <div className="ad-btn-row">
          {ORDER_STATUSES.map((s) => (
            <button
              key={s}
              className={`ad-btn ${order.status === s ? 'gold' : 'ghost'}`}
              disabled={saving || order.status === s}
              onClick={() => setStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
