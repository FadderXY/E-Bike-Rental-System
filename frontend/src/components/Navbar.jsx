
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  if (!user) return null

  return (
    <nav className="app-nav">
      <Link to={user.role === 'admin' ? '/admin/stats' : '/stations'}>
        Smart Bike Rental
      </Link>

      <div className="app-nav-links">
        {user.role === 'rider' ? (
  <>
    <Link to="/stations">Stations</Link>
    <Link to="/bikes">Bikes</Link>
    <Link to="/ride">Active Ride</Link>
    <Link to="/history">History</Link>
    <Link to="/profile">Profile</Link>
    <Link to="/report">Report</Link>
  </>
        ) : (
          <>
            <Link to="/admin/stats">Statistics</Link>
            <Link to="/admin/stations">Stations</Link>
            <Link to="/admin/bikes">Bikes</Link>
            <Link to="/admin/reports">Reports</Link>
          </>
        )}

        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar
