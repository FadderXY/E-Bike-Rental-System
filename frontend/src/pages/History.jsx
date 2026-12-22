import { useEffect, useState } from 'react'
import api from '../api/client'

function History() {
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/rentals/history')
        setRentals(response.data.data || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load ride history.')
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [])

  const formatDate = (value) => {
    if (!value) return 'Not available'
    return new Date(value).toLocaleString()
  }

  return (
    <main className="history-page">
      <header>
        <h1>Ride History</h1>
        <p>Review your previous bike rentals.</p>
      </header>

      {loading && <p>Loading ride history...</p>}
      {error && <p className="auth-error">{error}</p>}

      {!loading && !error && rentals.length === 0 && (
        <p>You haven't completed any rides yet.</p>
      )}

      <section className="history-list">
        {rentals.map((rental) => (
          <article className="history-card" key={rental.rental_id}>
            <h2>Ride #{rental.rental_id}</h2>
            <p><strong>Bike:</strong> {rental.bike_code}</p>
            <p><strong>Start station:</strong> {rental.start_station_name}</p>
            <p><strong>Return station:</strong> {rental.end_station_name || 'Not returned'}</p>
            <p><strong>Started:</strong> {formatDate(rental.start_time)}</p>
            <p><strong>Ended:</strong> {formatDate(rental.end_time)}</p>
            <p><strong>Distance:</strong> {rental.distance_km ?? 0} km</p>
            <p><strong>Total cost:</strong> {rental.total_cost ?? 'Pending'}</p>
            <p><strong>CO₂ saved:</strong> {rental.co2_saved_g ?? 0} g</p>
            <p><strong>Calories burned:</strong> {rental.calories_burned ?? 0}</p>
          </article>
        ))}
      </section>
    </main>
  )
}

export default History