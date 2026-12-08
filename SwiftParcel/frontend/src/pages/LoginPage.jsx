import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

const EMAIL_PATTERN = String.raw`^[A-Za-z0-9._%+\x2d]+@(?:[A-Za-z0-9](?:[A-Za-z0-9\x2d]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$`

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('customer')

  const handleLogin = (e) => {
    e.preventDefault()
    login({ email, role })
    navigate(role === 'agent' ? '/agent' : '/book')
  }

  return (
    <section className="login-layout">
      <div className="login-intro">
        <p className="eyebrow">COURIER MANAGEMENT, MADE SIMPLE</p>
        <h1>Every delivery, on the right track.</h1>
        <p>
          Book parcels, follow delivery progress, and keep your courier
          operations moving from one place.
        </p>
        <div className="intro-stat">
          <span className="stat-dot" />
          <span>One clear view from booking to delivery</span>
        </div>
      </div>
      <div className="panel login-panel">
        <p className="eyebrow">WELCOME TO SWIFTPARCEL</p>
        <h2>Sign in to continue</h2>
        <p className="muted">
          Task 1 demo sign-in. Credentials are not sent to a server.
        </p>
        <form className="form-stack" onSubmit={handleLogin}>
          <label className="field">
            <span>Email address</span>
            <input
              autoComplete="email"
              type="email"
              pattern={EMAIL_PATTERN}
              title="Enter an address like name@example.com with a valid domain suffix."
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter any demo password"
              required
            />
          </label>
          <label className="field">
            <span>Demo account role</span>
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="customer">Customer</option>
              <option value="agent">Delivery agent</option>
            </select>
          </label>
          <button className="button button-primary button-wide" type="submit">
            Sign in
          </button>
        </form>
        <p className="demo-note">
          Choose “Delivery agent” to preview the role-protected agent route.
        </p>
      </div>
    </section>
  )
}

export default LoginPage