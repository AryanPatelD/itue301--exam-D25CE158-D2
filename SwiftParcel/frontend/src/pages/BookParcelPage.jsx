import axios from 'axios'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api, { withAuth } from '../services/api.js'

function getHubList(responseData) {
  const possibleLists = [
    responseData,
    responseData?.hubs,
    responseData?.data,
    responseData?.data?.hubs
  ]
  const hubList = possibleLists.find(Array.isArray)

  if (!hubList) {
    throw new Error('The hubs response did not contain a hub list.')
  }

  return hubList
}

function getTrackingId(responseData) {
  const candidates = [
    responseData?.parcel,
    responseData?.data?.parcel,
    responseData?.data,
    responseData
  ]
  const parcel = candidates.find(
    (candidate) =>
      candidate &&
      typeof candidate === 'object' &&
      typeof candidate.trackingId === 'string' &&
      candidate.trackingId.length > 0
  )

  if (!parcel) {
    throw new Error('The booking response did not contain a tracking ID.')
  }

  return parcel.trackingId
}

function getRequestErrorMessage(error, fallback) {
  if (
    axios.isAxiosError(error) &&
    typeof error.response?.data?.message === 'string'
  ) {
    return error.response.data.message
  }

  return fallback
}

function BookParcelPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    originHubId: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard'
  })
  const [hubs, setHubs] = useState([])
  const [loadingHubs, setLoadingHubs] = useState(true)
  const [hubError, setHubError] = useState('')
  const [booking, setBooking] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    let active = true

    async function loadHubs() {
      try {
        const response = await api.get('/api/v1/hubs')
        const hubList = getHubList(response.data)
        if (active) {
          setHubs(hubList)
        }
      } catch (requestError) {
        if (!active) {
          return
        }

        if (
          axios.isAxiosError(requestError) &&
          requestError.response?.status === 401
        ) {
          logout()
          navigate('/', { replace: true })
        } else {
          setHubError(
            getRequestErrorMessage(
              requestError,
              'Unable to load operational hubs. Please try again.'
            )
          )
        }
      } finally {
        if (active) {
          setLoadingHubs(false)
        }
      }
    }

    loadHubs()
    return () => {
      active = false
    }
  }, [logout, navigate])

  const weight = Number.parseFloat(form.weightKg) || 0
  const baseCharge = 50 + 20 * weight
  const estimatedCharge = Math.round(
    form.serviceType === 'express' ? baseCharge * 1.5 : baseCharge
  )
  const operationalHubs = hubs.filter((hub) => hub.isOperational)

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  async function submitBooking(event) {
    event.preventDefault()
    setBooking(true)
    setFeedback(null)

    try {
      const response = await api.post(
        '/api/v1/parcels',
        {
          originHubId: form.originHubId,
          destinationCity: form.destinationCity.trim(),
          weightKg: Number(form.weightKg),
          serviceType: form.serviceType
        },
        withAuth(token)
      )
      const trackingId = getTrackingId(response.data)
      setFeedback({
        type: 'success',
        message: `Parcel booked successfully. Tracking ID: ${trackingId}`
      })
    } catch (requestError) {
      if (
        axios.isAxiosError(requestError) &&
        requestError.response?.status === 401
      ) {
        logout()
        navigate('/', { replace: true })
      } else {
        setFeedback({
          type: 'error',
          message: getRequestErrorMessage(
            requestError,
            'Unable to book your parcel. Please try again.'
          )
        })
      }
    } finally {
      setBooking(false)
    }
  }

  return (
    <section className="content-grid">
      <div>
        <p className="eyebrow">NEW SHIPMENT</p>
        <h1 className="page-title">Book a parcel</h1>
        <p className="page-subtitle">
          Enter the shipment details to see an instant delivery estimate.
        </p>
        <form className="panel form-stack" onSubmit={submitBooking}>
          <label className="field">
            <span>Origin hub</span>
            <select
              name="originHubId"
              value={form.originHubId}
              onChange={updateField}
              disabled={loadingHubs || operationalHubs.length === 0}
              required
            >
              <option value="">
                {loadingHubs ? 'Loading hubs...' : 'Select an operational hub'}
              </option>
              {operationalHubs.map((hub) => {
                const hubId = hub._id ?? hub.id
                return (
                  <option key={hubId} value={hubId}>
                    {hub.name} · {hub.city}
                  </option>
                )
              })}
            </select>
            {hubError && <small className="field-error" role="alert">{hubError}</small>}
            {!loadingHubs && !hubError && operationalHubs.length === 0 && (
              <small className="field-error">No operational hubs are available.</small>
            )}
          </label>
          <label className="field">
            <span>Destination city</span>
            <input
              name="destinationCity"
              type="text"
              value={form.destinationCity}
              onChange={updateField}
              placeholder="Where is the parcel going?"
              required
            />
          </label>
          <label className="field">
            <span>Weight (kg)</span>
            <input
              name="weightKg"
              type="number"
              min="0.1"
              max="30"
              step="0.1"
              value={form.weightKg}
              onChange={updateField}
              placeholder="e.g. 2.5"
              required
            />
            <small>Accepted weight: 0.1–30 kg</small>
          </label>
          <label className="field">
            <span>Service type</span>
            <select
              name="serviceType"
              value={form.serviceType}
              onChange={updateField}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>
          <button
            className="button button-primary"
            type="submit"
            disabled={booking || loadingHubs || operationalHubs.length === 0}
          >
            {booking ? 'Booking parcel...' : 'Book parcel'}
          </button>
          {feedback && (
            <p
              className={`notice notice-${feedback.type}`}
              role={feedback.type === 'error' ? 'alert' : 'status'}
            >
              {feedback.message}
            </p>
          )}
        </form>
      </div>
      <aside className="panel estimate-panel" aria-live="polite">
        <p className="eyebrow">ESTIMATED COURIER CHARGE</p>
        <p className="estimate-amount">₹{estimatedCharge}</p>
        <p className="muted">
          {form.serviceType === 'express' ? 'Express delivery' : 'Standard delivery'}
          {' · '} {weight || 0} kg
        </p>
        <div className="estimate-rule" />
        <p className="muted">Standard: ₹50 + ₹20 × weight</p>
        <p className="muted">Express: standard charge × 1.5</p>
        <p className="small-note">Estimate is rounded to the nearest rupee.</p>
      </aside>
    </section>
  )
}

export default BookParcelPage
