import axios from 'axios'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api, { withAuth } from '../services/api.js'
import ParcelCard from '../components/ParcelCard.jsx'

const LOAD_ERROR = 'Unable to load your parcels. Please try again.'
const statuses = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']

function getParcelList(responseData) {
  const possibleLists = [
    responseData,
    responseData?.parcels,
    responseData?.data,
    responseData?.data?.parcels
  ]
  const parcelList = possibleLists.find(Array.isArray)

  if (!parcelList) {
    throw new Error('The parcels response did not contain a parcel list.')
  }

  return parcelList
}

function getUpdatedParcel(responseData) {
  const candidates = [
    responseData?.parcel,
    responseData?.data?.parcel,
    responseData?.data,
    responseData
  ]
  const updatedParcel = candidates.find(
    (candidate) =>
      candidate &&
      typeof candidate === 'object' &&
      !Array.isArray(candidate) &&
      typeof candidate.status === 'string'
  )

  if (!updatedParcel) {
    throw new Error('The cancellation response did not contain an updated parcel.')
  }

  return updatedParcel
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

function MyParcelsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [feedback, setFeedback] = useState(null)
  const [cancellingTrackingId, setCancellingTrackingId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadParcels() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/api/v1/parcels/my', withAuth(token))
        const parcelList = getParcelList(response.data)
        if (active) {
          setParcels(parcelList)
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
          setError(LOAD_ERROR)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadParcels()
    return () => {
      active = false
    }
  }, [token, logout, navigate])

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId)
    const parcelId = parcel?._id ?? parcel?.id

    if (parcelId === undefined || parcelId === null) {
      setFeedback({
        type: 'error',
        message: 'This parcel is missing its server ID and cannot be cancelled.'
      })
      return
    }

    setCancellingTrackingId(trackingId)
    setFeedback(null)

    try {
      const response = await api.patch(
        `/api/v1/parcels/${encodeURIComponent(parcelId)}/cancel`,
        {},
        withAuth(token)
      )
      const updatedParcel = getUpdatedParcel(response.data)
      const mergedParcel = { ...parcel, ...updatedParcel }

      setParcels((currentParcels) =>
        currentParcels.map((item) => {
          const itemId = item._id ?? item.id
          return String(itemId) === String(parcelId) ? mergedParcel : item
        })
      )
      setFeedback({
        type: 'success',
        message: `Parcel ${trackingId} was cancelled successfully.`
      })
    } catch (requestError) {
      if (
        axios.isAxiosError(requestError) &&
        requestError.response?.status === 401
      ) {
        logout()
        navigate('/', { replace: true })
        return
      }

      setFeedback({
        type: 'error',
        message: getRequestErrorMessage(
          requestError,
          'Unable to cancel this parcel. Please try again.'
        )
      })
    } finally {
      setCancellingTrackingId(null)
    }
  }

  const filteredParcels = parcels.filter(
    (parcel) => statusFilter === 'all' || parcel.status === statusFilter
  )

  if (loading) {
    return (
      <div className="loading-panel" role="status">
        Loading your parcels...
      </div>
    )
  }

  if (error) {
    return (
      <section>
        <p className="eyebrow">SHIPMENT OVERVIEW</p>
        <h1 className="page-title">My parcels</h1>
        <p className="notice notice-error" role="alert">{error}</p>
      </section>
    )
  }

  return (
    <section>
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">SHIPMENT OVERVIEW</p>
          <h1 className="page-title">My parcels</h1>
          <p className="page-subtitle">
            Review delivery progress and manage eligible bookings.
          </p>
        </div>
        <span className="count-pill">{filteredParcels.length} parcels</span>
      </div>
      <div className="parcel-controls">
        <label className="field filter-field">
          <span>Filter by status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === 'all' ? 'All' : status}
              </option>
            ))}
          </select>
        </label>
      </div>
      {feedback && (
        <p
          className={`notice notice-${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}
      {filteredParcels.length === 0 ? (
        <div className="empty-state panel">
          <h2>No parcels found</h2>
          <p className="muted">
            {parcels.length === 0
              ? 'Your booked parcels will appear here.'
              : 'No parcels match this status filter.'}
          </p>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id ?? parcel.id ?? parcel.trackingId}
              {...parcel}
              onCancel={cancelParcel}
              isCancelling={cancellingTrackingId === parcel.trackingId}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default MyParcelsPage
