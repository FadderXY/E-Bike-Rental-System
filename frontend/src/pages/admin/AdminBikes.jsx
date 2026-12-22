
import { useEffect, useState } from 'react'
import api from '../../api/client'

function AdminBikes() {
  const [bikes, setBikes] = useState([])
  const [stations, setStations] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    bikeCode: '',
    qrCode: '',
    batteryMinutes: '',
    latitude: '',
    longitude: '',
    stationId: '',
  })

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [bikeResponse, stationResponse] = await Promise.all([
        api.get('/bikes'),
        api.get('/stations'),
      ])

      setBikes(bikeResponse.data.data || [])
      setStations(stationResponse.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load bike data.')
    } finally {
      setLoading(false)
    }
  }

 useEffect(() => {
  const loadInitialData = async () => {
    try {
      const [bikeResponse, stationResponse] = await Promise.all([
        api.get('/bikes'),
        api.get('/stations'),
      ])

      setBikes(bikeResponse.data.data || [])
      setStations(stationResponse.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load bike data.')
    } finally {
      setLoading(false)
    }
  }

  loadInitialData()
}, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)

    try {
      await api.post('/bikes', {
        bikeCode: form.bikeCode.trim(),
        qrCode: form.qrCode.trim(),
        batteryMinutes: Number(form.batteryMinutes),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        stationId: Number(form.stationId),
      })

      setMessage('Bike created successfully.')

      setForm({
        bikeCode: '',
        qrCode: '',
        batteryMinutes: '',
        latitude: '',
        longitude: '',
        stationId: '',
      })

      await fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create bike.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (bikeId, status) => {
    setError('')
    setMessage('')

    try {
      await api.patch(`/bikes/${bikeId}/status`, { status })
      setMessage(`Bike ${bikeId} status updated.`)
      await fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update bike status.')
    }
  }

  return (
    <main className="admin-bikes-page">
      <header className="stations-header">
        <h1>Manage Bikes</h1>
        <p>View, register, and update bike information.</p>
      </header>

      <section className="admin-bike-form">
        <h2>Add New Bike</h2>

        {error && <p className="auth-error">{error}</p>}
        {message && <p className="profile-success">{message}</p>}

        <form onSubmit={handleSubmit}>
          <label>Bike Code</label>
          <input
            name="bikeCode"
            value={form.bikeCode}
            onChange={handleChange}
            required
          />

          <label>QR Code</label>
          <input
            name="qrCode"
            value={form.qrCode}
            onChange={handleChange}
            required
          />

          <label>Battery Minutes</label>
          <input
            type="number"
            name="batteryMinutes"
            min="15"
            step="1"
            value={form.batteryMinutes}
            onChange={handleChange}
            required
          />

          <label>Latitude</label>
          <input
            type="number"
            name="latitude"
            step="any"
            min="-90"
            max="90"
            value={form.latitude}
            onChange={handleChange}
            required
          />

          <label>Longitude</label>
          <input
            type="number"
            name="longitude"
            step="any"
            min="-180"
            max="180"
            value={form.longitude}
            onChange={handleChange}
            required
          />

          <label>Station</label>
          <select
            name="stationId"
            value={form.stationId}
            onChange={handleChange}
            required
          >
            <option value="">Select a station</option>
            {stations.map((station) => (
              <option key={station.station_id} value={station.station_id}>
                {station.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={submitting || stations.length === 0}
          >
            {submitting ? 'Adding...' : 'Add Bike'}
          </button>

          {stations.length === 0 && !loading && (
            <p>Create a station before adding a bike.</p>
          )}
        </form>
      </section>

      <section className="admin-bike-list">
        <h2>Registered Bikes</h2>

        {loading && <p>Loading bikes...</p>}

        {!loading && bikes.length === 0 && (
          <p>No bikes found.</p>
        )}

        <div className="stations-grid">
          {bikes.map((bike) => (
            <article className="station-card" key={bike.bike_id}>
              <h2>{bike.bike_code}</h2>

              <p>Bike ID: {bike.bike_id}</p>
              <p>Station: {bike.station_name || 'Not assigned'}</p>
              <p>Battery: {bike.battery_minutes} minutes</p>
              <p>Lock: {bike.lock_state}</p>
              <p>
                Location: {bike.latitude}, {bike.longitude}
              </p>

              <div className="admin-bike-status">
                <label>Status</label>
                <select
                  value={bike.status}
                  onChange={(event) =>
                    handleStatusChange(bike.bike_id, event.target.value)
                  }
                >
                  <option value="available">Available</option>
                  <option value="charging">Charging</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default AdminBikes
