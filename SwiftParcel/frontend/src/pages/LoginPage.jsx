import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import api from '../services/api.js'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

const EMAIL_PATTERN = String.raw`^[A-Za-z0-9._%+\x2d]+@(?:[A-Za-z0-9](?:[A-Za-z0-9\x2d]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$`

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const changeMode = (registering) => {
    setIsRegistering(registering)
    setError('')
    setNotice('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setNotice('')

    try {
      if (isRegistering) {
        const response = await api.post('/api/v1/auth/register', {
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim()
        })

        if (response.data?.success !== true) {
          throw new Error('Unable to create your account. Please try again.')
        }

        setIsRegistering(false)
        setNotice('Account created. Sign in with your new credentials.')
        return
      }

      const auth = await login({ email, password })
      navigate(auth.role === 'agent' ? '/agent' : '/book', { replace: true })
    } catch (requestError) {
      const serverMessage = axios.isAxiosError(requestError)
        ? requestError.response?.data?.message
        : requestError instanceof Error
          ? requestError.message
          : null
      setError(
        typeof serverMessage === 'string'
          ? serverMessage
          : isRegistering
            ? 'Unable to create your account. Please try again.'
            : 'Unable to sign in. Check your credentials and try again.'
      )
    } finally {
      setSubmitting(false)
    }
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
        <h2>{isRegistering ? 'Create your account' : 'Sign in to continue'}</h2>
        <p className="muted">
          {isRegistering
            ? 'Register as a customer to start booking and tracking parcels.'
            : 'Sign in with a registered SwiftParcel customer or agent account.'}
        </p>
        {notice && <p className="notice notice-success" role="status">{notice}</p>}
        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegistering && (
            <label className="field">
              <span>Full name</span>
              <input
                autoComplete="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your full name"
                required
              />
            </label>
          )}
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
          {isRegistering && (
            <label className="field">
              <span>Phone number</span>
              <input
                autoComplete="tel"
                inputMode="tel"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Your phone number"
                required
              />
            </label>
          )}
          <label className="field">
            <span>
              {isRegistering ? 'Password (at least 8 characters)' : 'Password'}
            </span>
            <input
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              type="password"
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>
          <button
            className="button button-primary button-wide"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? isRegistering
                ? 'Creating account...'
                : 'Signing in...'
              : isRegistering
                ? 'Create account'
                : 'Sign in'}
          </button>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
        </form>
        <p className="account-switch">
          {isRegistering ? 'Already have an account?' : 'New to SwiftParcel?'}
          <button
            className="text-button"
            type="button"
            disabled={submitting}
            onClick={() => changeMode(!isRegistering)}
          >
            {isRegistering ? 'Sign in' : 'Create an account'}
          </button>
        </p>
        <p className="demo-note">
          New accounts are customers. Agent access is assigned by the server.
        </p>
      </div>
    </section>
  )
}

export default LoginPage