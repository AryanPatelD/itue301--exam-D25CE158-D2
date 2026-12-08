import './ParcelCard.css'

const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
}

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  isCancelling = false
}) {
  const badgeColor = statusColors[status] || 'grey'

  return (
    <article className="parcel-card">
      <div className="parcel-card-heading">
        <div>
          <p className="eyebrow">TRACKING ID</p>
          <h2 className="tracking-id">{trackingId}</h2>
        </div>
        <div className="parcel-tags">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="status-badge"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>
      <dl className="parcel-details">
        <div>
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{serviceType}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>
      {status === 'booked' && (
        <button
          className="button button-danger"
          onClick={() => onCancel?.(trackingId)}
          disabled={isCancelling}
          type="button"
        >
          {isCancelling ? 'Cancelling...' : 'Cancel parcel'}
        </button>
      )}
    </article>
  )
}

export default ParcelCard
