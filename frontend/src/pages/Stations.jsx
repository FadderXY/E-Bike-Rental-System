import { useEffect, useState } from 'react'
import api from '../api/client'

function Stations() {
  const [stations, setStations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const response = await api.get('/stations')

        const data = response.data.data
        setStations(Array.isArray(data) ? data : data.stations || [])
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load stations.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStations()
  }, [])

  return (
    <main className="stations-page">
      <header className="stations-header">
        <div>
          <h1>Bike Stations</h1>
          <p>Find an available bike near you.</p>
        </div>
      </header>

      {loading && <p>Loading stations...</p>}

      {error && <p className="auth-error">{error}</p>}

      {!loading && !error && stations.length === 0 && (
        <p>No stations are currently available.</p>
      )}

      <section className="stations-grid">
        {stations.map((station) => (
          <article className="station-card" key={station.station_id}>
            <h2>{station.name}</h2>

            <p>
              <p>
  {station.latitude != null && station.longitude != null
    ? `Coordinates: ${station.latitude}, ${station.longitude}`
    : 'Location not provided'}
</p>
            </p>

            <div className="station-bikes">
              <strong>
                {station.available_bikes ?? 0}
              </strong>
              <span>Available bikes</span>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export default Stations