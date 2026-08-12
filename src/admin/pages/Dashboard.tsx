import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import type { DashboardData } from '../types'
import { formatPrice } from '../../lib/format'

const money = (n: number) => formatPrice(n)
const date = (s: string) => new Date(s).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    adminApi
      .get<DashboardData>('/admin/dashboard')
      .then(setData)
      .catch((e) => setErr(e.message))
  }, [])

  if (err) return <p className="ad-err">Failed to load: {err}</p>
  if (!data) return <div className="ad-spinner" />

  return (
    <div className="ad">
      <div className="ad-topbar">
        <h1 className="ad-page-title">Dashboard</h1>
        <Link to="/admin/products/new" className="ad-btn gold">+ New Product</Link>
      </div>

      <div className="ad-cards">
        <div className="ad-card"><div className="label">Products</div><div className="value">{data.totals.products}</div></div>
        <div className="ad-card"><div className="label">Orders</div><div className="value">{data.totals.orders}</div></div>
        <div className="ad-card"><div className="label">Pending</div><div className="value">{data.totals.pendingOrders}</div></div>
        <div className="ad-card"><div className="label">Customers</div><div className="value">{data.totals.customers}</div></div>
      </div>

      <div className="ad-panel">
        <div className="ad-panel-head">Recent Orders</div>
        {data.recentOrders.length === 0 ? (
          <div className="ad-empty">No orders yet.</div>
        ) : (
          <table className="ad-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {data.recentOrders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/admin/orders/${o.id}`}>{o.id.slice(0, 8)}</Link></td>
                  <td>{o.customer.fullName}</td>
                  <td>{date(o.createdAt)}</td>
                  <td>{money(o.total)}</td>
                  <td><span className="ad-badge">{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="ad-panel">
        <div className="ad-panel-head">Low Stock</div>
        {data.lowStockProducts.length === 0 ? (
          <div className="ad-empty">All products well stocked.</div>
        ) : (
          <table className="ad-table">
            <thead><tr><th>Product</th><th>Category</th><th>Stock</th></tr></thead>
            <tbody>
              {data.lowStockProducts.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/admin/products/${p.id}/edit`}>{p.name}</Link></td>
                  <td>{p.subcategory ?? p.category}</td>
                  <td><span className="ad-badge danger">{p.stock} left</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
