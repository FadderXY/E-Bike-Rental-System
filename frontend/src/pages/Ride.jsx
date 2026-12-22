
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../api/client'

function Ride() {
 const location = useLocation()
const navigate = useNavigate()

const [activeRide, setActiveRide] = useState(location.state || null)

const rentalId = activeRide?.rentalId
const bikeId = activeRide?.bikeId
const startTime = activeRide?.startTime
  const [bikeLocation, setBikeLocation] = useState(null)
  const [stations, setStations] = useState([])
  const [selectedStation, setSelectedStation] = useState('')
  const [loading, setLoading] = useState(Boolean(rentalId && bikeId))
  const [ending, setEnding] = useState(false)
  const [completedRide, setCompletedRide] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
  if (activeRide) return

  const fetchActiveRide = async () => {
    try {
      const response = await api.get('/rentals/history')
      const rentals = response.data.data

      const activeRental = rentals.find(
        (rental) => rental.end_time === null
      )

      if (activeRental) {
        setActiveRide({
          rentalId: activeRental.rental_id,
          bikeId: activeRental.bike_id,
          startTime: activeRental.start_time,
        })
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to check active ride.'
      )
    }
  }

  fetchActiveRide()
}, [activeRide])

  const hasActiveRide = Boolean(rentalId && bikeId)

  useEffect(() => {
    if (!hasActiveRide) return

    let isMounted = true

    const fetchLocation = async () => {
      try {
        const response = await api.get(`/bikes/${bikeId}/location`)

        if (isMounted) {
          setBikeLocation(response.data.data)
          setError('')
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to get bike location.'
          )
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    fetchLocation()
    const interval = setInterval(fetchLocation, 5000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [bikeId, hasActiveRide])

  useEffect(() => {
    if (!hasActiveRide) return

    const fetchStations = async () => {
      try {
        const response = await api.get('/stations')
        const data = response.data.data
        setStations(Array.isArray(data) ? data : data.stations || [])
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load return stations.'
        )
      }
    }

    fetchStations()
  }, [hasActiveRide])

  const formatTime = (value) => {
    if (!value) return 'Not available'
    return new Date(value).toLocaleString()
  }

  const handleEndRide = async () => {
    if (!selectedStation) {
      setError('Please select a return station.')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to end this ride at the selected station?'
    )

    if (!confirmed) return

    setEnding(true)
    setError('')

    try {
      const response = await api.post(`/rentals/${rentalId}/end`, {
        stationId: Number(selectedStation),
      })

      setCompletedRide(response.data.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to end the ride.'
      )
    } finally {
      setEnding(false)
    }
  }

  return (
    <main className="ride-page">
      <section className="ride-card">
        {!hasActiveRide ? (
          <>
            <h1>No Active Ride</h1>
            <p>You don't currently have an active ride.</p>
            <button
              className="end-ride-button"
              onClick={() => navigate('/stations')}
            >
              Browse Stations
            </button>
          </>
        ) : completedRide ? (
          <>
            <h1>Ride Completed</h1>
            <p>Your bike has been returned successfully.</p>

            <div className="ride-details">
              <p><strong>Rental ID:</strong> {completedRide.rental?.rental_id ?? rentalId}</p>
              <p><strong>End time:</strong> {formatTime(completedRide.rental?.end_time)}</p>
              <p><strong>Total cost:</strong> {completedRide.rental?.total_cost ?? 'Not available'}</p>
              <p><strong>Distance:</strong> {completedRide.rental?.distance_km ?? 'Not available'} km</p>
              <p><strong>CO₂ saved:</strong> {completedRide.rental?.co2_saved_g ?? 'Not available'} g</p>
              <p><strong>Calories burned:</strong> {completedRide.rental?.calories_burned ?? 'Not available'}</p>
            </div>

            <button
              className="end-ride-button"
              onClick={() => navigate('/stations')}
            >
              Browse Stations
            </button>
          </>
        ) : (
          <>
            <h1>Active Ride</h1>
            <p>Your bike is currently unlocked.</p>

            <div className="ride-details">
              <p><strong>Rental ID:</strong> {rentalId}</p>
              <p><strong>Bike ID:</strong> {bikeId}</p>
              <p><strong>Started:</strong> {formatTime(startTime)}</p>
            </div>

            <h2>Live Bike Location</h2>

            {loading && <p>Loading bike location...</p>}

            {bikeLocation && (
              <div className="location-details">
                <p>Latitude: {bikeLocation.latitude}</p>
                <p>Longitude: {bikeLocation.longitude}</p>
                <p>Last updated: {formatTime(bikeLocation.last_updated_at)}</p>
              </div>
            )}

            <h2>Return Bike</h2>

            <label htmlFor="return-station">Select return station</label>

            <select
              id="return-station"
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
              disabled={ending}
            >
              <option value="">Choose a station</option>
              {stations.map((station) => (
                <option
                  key={station.station_id}
                  value={station.station_id}
                >
                  {station.name}
                </option>
              ))}
            </select>

            {error && <p className="auth-error">{error}</p>}

            <button
              className="end-ride-button"
              onClick={handleEndRide}
              disabled={ending || !selectedStation}
            >
              {ending ? 'Ending Ride...' : 'End Ride'}
            </button>
          </>
        )}
      </section>
    </main>
  )
}

export default Ride
