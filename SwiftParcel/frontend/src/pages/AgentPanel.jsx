import { useAuth } from '../context/AuthContext.jsx'

function AgentPanel() {
  const { customer } = useAuth()

  return (
    <section>
      <p className="eyebrow">DELIVERY OPERATIONS</p>
      <h1 className="page-title">Agent tools</h1>
      <p className="page-subtitle">
        Welcome, {customer?.name}. This Task 1 view is a UI demo; operational
        actions will be connected in later tasks.
      </p>
      <div className="dashboard-grid">
        <article className="panel dashboard-card">
          <span className="dashboard-icon" aria-hidden="true">01</span>
          <h2>Parcel status updates</h2>
          <p className="muted">A workspace for progressing assigned deliveries.</p>
          <span className="feature-status">Ready for API integration</span>
        </article>
        <article className="panel dashboard-card">
          <span className="dashboard-icon" aria-hidden="true">02</span>
          <h2>Hub operations</h2>
          <p className="muted">A workspace for viewing and managing hub activity.</p>
          <span className="feature-status">Ready for API integration</span>
        </article>
      </div>
    </section>
  )
}

export default AgentPanel
