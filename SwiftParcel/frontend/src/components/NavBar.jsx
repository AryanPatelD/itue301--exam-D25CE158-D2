import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function NavBar() {
  const { customer, role, logout } = useAuth()

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="SwiftParcel home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>SwiftParcel</span>
        </Link>
        <div className="nav-links">
          {customer ? (
            <>
              <Link to="/book">Book a parcel</Link>
              <Link to="/my-parcels">My parcels</Link>
              {role === 'agent' && <Link to="/agent">Agent tools</Link>}
              <button className="button button-quiet" onClick={logout} type="button">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/">Sign in</Link>
          )}
        </div>
      </nav>
    </header>
  )
}

export default NavBar