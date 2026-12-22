
import { useEffect, useState } from 'react'
import api from '../api/client'

function Report() {
  const [rentals, setRentals] = useState([])
  const [rentalId, setRentalId] = useState('')
  const [category, setCategory] = useState('bike_issue')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingRentals, setLoadingRentals] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        const response = await api.get('/rentals/history')
        setRentals(response.data.data || [])
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load your rentals.'
        )
      } finally {
        setLoadingRentals(false)
      }
    }

    fetchRentals()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      await api.post('/reports', {
        rentalId: Number(rentalId),
        category,
        description,
      })

      setMessage('Your report has been submitted successfully.')
      setRentalId('')
      setCategory('bike_issue')
      setDescription('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit report.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="report-page">
      <section className="report-card">
        <h1>Report an Issue</h1>
        <p>Tell us about a problem with one of your rentals.</p>

        {error && <p className="auth-error">{error}</p>}
        {message && <p className="profile-success">{message}</p>}

        {loadingRentals ? (
          <p>Loading your rentals...</p>
        ) : rentals.length === 0 ? (
          <p>You have no rentals available to report.</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="rentalId">Select Rental</label>
            <select
              id="rentalId"
              value={rentalId}
              onChange={(e) => setRentalId(e.target.value)}
              required
            >
              <option value="">Choose a rental</option>
              {rentals.map((rental) => (
                <option key={rental.rental_id} value={rental.rental_id}>
                  Rental #{rental.rental_id} - {rental.bike_code}
                </option>
              ))}
            </select>

            <label htmlFor="category">Report Category</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="bike_issue">Bike Issue</option>
              <option value="ride_issue">Ride Issue</option>
              <option value="safety">Safety</option>
              <option value="other">Other</option>
            </select>

            <label htmlFor="description">Issue Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue..."
              rows="5"
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}

export default Report
