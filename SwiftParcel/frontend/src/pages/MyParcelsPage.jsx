import { useState } from 'react'
import ParcelCard from '../components/ParcelCard.jsx'

const demoParcels = [
  {
    trackingId: 'SP-DEMO-1042',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135
  },
  {
    trackingId: 'SP-DEMO-1043',
    destinationCity: 'Pune',
    weightKg: 1.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 80
  }
]

function MyParcelsPage() {
  const [parcels, setParcels] = useState(demoParcels)

  function cancelParcel(trackingId) {
    setParcels((currentParcels) =>
      currentParcels.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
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
        <span className="count-pill">{parcels.length} parcels</span>
      </div>
      <p className="demo-banner">
        Sample Task 1 data only. Parcel records are not loaded from a server.
      </p>
      {parcels.length === 0 ? (
        <div className="empty-state panel">
          <h2>No parcels yet</h2>
          <p className="muted">Book a parcel to see it listed here.</p>
        </div>
      ) : (
        <div className="parcel-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              {...parcel}
              onCancel={cancelParcel}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default MyParcelsPage
