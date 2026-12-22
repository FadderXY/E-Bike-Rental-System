import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

function Bikes() {
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const response = await api.get('/bikes')

        const data = response.data.data
        setBikes(Array.isArray(data) ? data : data.bikes || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load bikes.')
      } finally {
        setLoading(false)
      }
    }

    fetchBikes()
  }, [])

  return (
    <main className="bikes-page">
      <header className="bikes-header">
        <h1>Available Bikes</h1>
        <p>Choose a bike and start your ride.</p>
      </header>

      {loading && <p>Loading bikes...</p>}
      {error && <p className="auth-error">{error}</p>}

      {!loading && !error && bikes.length === 0 && (
        <p>No bikes are currently available.</p>
      )}

      <section className="bikes-grid">
        {bikes.map((bike) => (
          <article className="bike-card" key={bike.bike_id}>
            <h2>{bike.model || bike.name || `Bike #${bike.bike_id}`}</h2>

            <p>
            Bike Code: {bike.bike_code || 'Not provided'}
            </p>

            <p>
              Status: <strong>{bike.status || 'Unknown'}</strong>
            </p>

            {bike.station_name && (
              <p>Station: {bike.station_name}</p>
            )}

            {bike.status === 'available' && (
              <Link
                className="bike-unlock-button"
                to={`/unlock/${bike.bike_id}`}
              >
                Unlock Bike
              </Link>
            )}
          </article>
        ))}
      </section>
    </main>
  )
}

export default Bikes