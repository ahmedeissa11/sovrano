import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminAuth, isSupabaseConfigured } from '../auth'

export default function Login() {
  const { signIn } = useAdminAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) setErr(error)
    else nav('/admin', { replace: true })
  }

  return (
    <div className="ad-login ad">
      <form className="ad-login-card" onSubmit={submit}>
        <h1>SOVRANO</h1>
        <div className="sub">Admin Access</div>
        {!isSupabaseConfigured ? (
          <p className="ad-err">
            Supabase is not configured. Set <code>VITE_SUPABASE_ANON_KEY</code> in the frontend
            environment to enable admin sign-in.
          </p>
        ) : (
          <div className="ad-form">
            <div className="ad-field">
              <label>Email</label>
              <input
                className="ad-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="ad-field">
              <label>Password</label>
              <input
                className="ad-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {err ? <p className="ad-err">{err}</p> : null}
            <button className="ad-btn gold" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
