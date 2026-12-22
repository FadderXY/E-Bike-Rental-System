
import { useEffect, useState } from 'react'
import api from '../../api/client'

function AdminStations() {
  const [stations, setStations] = useState([])
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    name: '',
    latitude: '',
    longitude: '',
    capacity: '',
    zoneId: '',
  })

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [stationResponse, zoneResponse] = await Promise.all([
        api.get('/stations'),
        api.get('/zones'),
      ])

      setStations(stationResponse.data.data || [])
      setZones(zoneResponse.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load station data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  const loadInitialData = async () => {
    try {
      const [stationResponse, zoneResponse] = await Promise.all([
        api.get('/stations'),
        api.get('/zones'),
      ])

      setStations(stationResponse.data.data || [])
      setZones(zoneResponse.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load station data.')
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
      await api.post('/stations', {
        name: form.name.trim(),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        capacity: Number(form.capacity),
        zoneId: Number(form.zoneId),
      })

      setMessage('Station created successfully.')

      setForm({
        name: '',
        latitude: '',
        longitude: '',
        capacity: '',
        zoneId: '',
      })

      await fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create station.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-stations-page">
      <header className="stations-header">
        <h1>Manage Stations</h1>
        <p>View existing stations and create new ones.</p>
      </header>

      <section className="admin-station-form">
        <h2>Create New Station</h2>

        {error && <p className="auth-error">{error}</p>}
        {message && <p className="profile-success">{message}</p>}

        <form onSubmit={handleSubmit}>
          <label>Station Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Latitude</label>
          <input
            type="number"
            step="any"
            name="latitude"
            value={form.latitude}
            onChange={handleChange}
            min="-90"
            max="90"
            required
          />

          <label>Longitude</label>
          <input
            type="number"
            step="any"
            name="longitude"
            value={form.longitude}
            onChange={handleChange}
            min="-180"
            max="180"
            required
          />

          <label>Capacity</label>
          <input
            type="number"
            name="capacity"
            value={form.capacity}
            onChange={handleChange}
            min="1"
            step="1"
            required
          />

          <label>Zone</label>
          <select
            name="zoneId"
            value={form.zoneId}
            onChange={handleChange}
            required
          >
            <option value="">Select a zone</option>
            {zones.map((zone) => (
              <option key={zone.zone_id} value={zone.zone_id}>
                {zone.name} ({zone.zone_type})
              </option>
            ))}
          </select>

          <button type="submit" disabled={submitting || zones.length === 0}>
            {submitting ? 'Creating...' : 'Create Station'}
          </button>

          {zones.length === 0 && !loading && (
            <p>No zones available. Create a zone in the database first.</p>
          )}
        </form>
      </section>

      <section className="admin-station-list">
        <h2>Existing Stations</h2>

        {loading && <p>Loading stations...</p>}

        {!loading && stations.length === 0 && (
          <p>No stations found.</p>
        )}

        <div className="stations-grid">
          {stations.map((station) => (
            <article className="station-card" key={station.station_id}>
              <h2>{station.name}</h2>
              <p>
                Coordinates: {station.latitude}, {station.longitude}
              </p>
              <p>Capacity: {station.capacity}</p>
              <p>Zone ID: {station.zone_id}</p>

              <div className="station-bikes">
                <strong>{station.available_bikes ?? 0}</strong>
                <span>Available bikes</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default AdminStations
