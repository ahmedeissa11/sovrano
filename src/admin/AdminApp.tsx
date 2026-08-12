import './admin.css'
import { Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { AdminAuthProvider, useAdminAuth } from './auth'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ProductForm from './pages/ProductForm'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Customers from './pages/Customers'
import CustomerDetail from './pages/CustomerDetail'

const NAV: { to: string; label: string; end?: boolean }[] = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/customers', label: 'Customers' },
]

function Layout() {
  const { signOut } = useAdminAuth()
  const nav = useNavigate()
  return (
    <div className="ad-layout ad">
      <aside className="ad-sidebar">
        <div className="ad-brand">
          SOVRANO
          <small>Admin</small>
        </div>
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) => `ad-nav-link ${isActive ? 'active' : ''}`}
          >
            {n.label}
          </NavLink>
        ))}
        <div style={{ marginTop: 'auto' }}>
          <button
            className="ad-nav-link"
            onClick={async () => {
              await signOut()
              nav('/admin/login', { replace: true })
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>
      <main className="ad-main">
        <Outlet />
      </main>
    </div>
  )
}

function Protected() {
  const { ready, session } = useAdminAuth()
  if (!ready) return <div className="ad"><div className="ad-spinner" /></div>
  if (!session) return <Navigate to="/admin/login" replace />
  return <Layout />
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<Protected />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id/edit" element={<ProductForm />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="customers" element={<Customers />} />
          <Route path="customers/:id" element={<CustomerDetail />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  )
}
