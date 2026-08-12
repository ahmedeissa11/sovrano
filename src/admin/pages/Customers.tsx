import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import type { AdminCustomer } from '../types'

export default function Customers() {
  const [customers, setCustomers] = useState<AdminCustomer[] | null>(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    const query = q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ''
    adminApi.get<AdminCustomer[]>(`/admin/customers${query}`).then(setCustomers).catch((e) => setErr(e.message))
  }, [q])

  return (
    <div className="ad">
      <div className="ad-topbar">
        <h1 className="ad-page-title">Customers</h1>
        <input className="ad-input" style={{ maxWidth: 260 }} placeholder="Search name / email / phone…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {err ? <p className="ad-err">{err}</p> : null}
      {!customers ? (
        <div className="ad-spinner" />
      ) : customers.length === 0 ? (
        <div className="ad-panel"><div className="ad-empty">No customers found.</div></div>
      ) : (
        <div className="ad-panel">
          <table className="ad-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Orders</th></tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td><Link to={`/admin/customers/${c.id}`}>{c.fullName}</Link></td>
                  <td className="ad-hint">{c.email}</td>
                  <td className="ad-hint">{c.phone}</td>
                  <td>{c.city}</td>
                  <td>{c.orderIds.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
