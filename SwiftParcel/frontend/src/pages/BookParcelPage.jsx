import { useState } from 'react'

const demoHubs = [
  { id: 'hub-mumbai', name: 'Mumbai Central', city: 'Mumbai', isOperational: true },
  { id: 'hub-delhi', name: 'New Delhi Hub', city: 'New Delhi', isOperational: true },
  { id: 'hub-jaipur', name: 'Jaipur Hub', city: 'Jaipur', isOperational: false }
]

function BookParcelPage() {
  const [form, setForm] = useState({
    originHubId: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard'
  })
  const [message, setMessage] = useState('')

  const weight = Number.parseFloat(form.weightKg) || 0
  const baseCharge = 50 + 20 * weight
  const estimatedCharge = Math.round(
    form.serviceType === 'express' ? baseCharge * 1.5 : baseCharge
  )

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  return (
    <section className="content-grid">
      <div>
        <p className="eyebrow">NEW SHIPMENT</p>
        <h1 className="page-title">Book a parcel</h1>
        <p className="page-subtitle">
          Enter the shipment details to see an instant delivery estimate.
        </p>
        <form
          className="panel form-stack"
          onSubmit={(event) => {
            event.preventDefault()
            setMessage('Task 1 demo only: parcel booking is not connected to a backend yet.')
          }}
        >
          <label className="field">
            <span>Origin hub</span>
            <select
              name="originHubId"
              value={form.originHubId}
              onChange={updateField}
              required
            >
              <option value="">Select an operational hub</option>
              {demoHubs.filter((hub) => hub.isOperational).map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name} · {hub.city}
                </option>
              ))}
            </select>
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
          <button className="button button-primary" type="submit">
            Review estimate
          </button>
          {message && <p className="notice" role="status">{message}</p>}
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