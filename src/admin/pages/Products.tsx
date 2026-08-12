import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../lib/adminApi'
import type { AdminProduct } from '../types'
import { formatPrice } from '../../lib/format'

export default function Products() {
  const [products, setProducts] = useState<AdminProduct[] | null>(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')

  const load = () => adminApi.get<AdminProduct[]>('/products').then(setProducts).catch((e) => setErr(e.message))
  useEffect(() => { void load() }, [])

  const filtered = useMemo(() => {
    if (!products) return []
    const term = q.trim().toLowerCase()
    return products.filter(
      (p) =>
        (cat === 'All' || p.category === cat) &&
        (!term || p.name.toLowerCase().includes(term) || p.id.includes(term)),
    )
  }, [products, q, cat])

  return (
    <div className="ad">
      <div className="ad-topbar">
        <h1 className="ad-page-title">Products</h1>
        <Link to="/admin/products/new" className="ad-btn gold">+ New Product</Link>
      </div>

      <div className="ad-btn-row" style={{ marginBottom: '1rem' }}>
        <input className="ad-input" style={{ maxWidth: 260 }} placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="ad-select" style={{ maxWidth: 180 }} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option>All</option>
          <option>Watches</option>
          <option>Accessories</option>
        </select>
      </div>

      {err ? <p className="ad-err">{err}</p> : null}
      {!products ? (
        <div className="ad-spinner" />
      ) : (
        <div className="ad-panel">
          <table className="ad-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'center' }}>
                      <img className="ad-thumb" src={p.images[0]} alt="" />
                      <Link to={`/admin/products/${p.id}/edit`}>{p.name}</Link>
                    </div>
                  </td>
                  <td>{p.subcategory ?? p.category}</td>
                  <td>{formatPrice(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>{p.featured ? <span className="ad-badge gold">Featured</span> : <span className="ad-muted">—</span>}</td>
                  <td><Link to={`/admin/products/${p.id}/edit`} className="ad-btn ghost">Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
